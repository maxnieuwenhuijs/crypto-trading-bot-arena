const ccxt = require('ccxt');
const schedule = require('node-schedule');
const Bot = require('./Bot');
const Logger = require('../utils/logger');

class Simulation {
    constructor(id, config = {}) {
        this.id = id;
        this.config = {
            exchange: 'binance',
            symbol: 'BTC/USDT',
            timeframe: '1m',
            startBalance: 10000,
            ...config
        };
        
        this.logger = new Logger(`Simulation-${id}`);
        this.logger.info('Creating new simulation', this.config);
        
        this.exchange = new ccxt[this.config.exchange]();
        this.bots = [];
        this.candles = [];
        this.isRunning = false;
        this.job = null;
        this.startTime = Date.now();
        this.lastUpdate = Date.now();
        this.isWarmingUp = true;  // Track warmup phase internally
    }

    async addBot(strategy) {
        // This method is called during setup, we don't know final bot count yet
        // So we'll use the full balance for now and adjust it later
        const bot = new Bot(
            `bot_${this.bots.length + 1}`,
            strategy,
            this.config.startBalance,  // Will be adjusted in start()
            this.config.symbol,
            this.config.exchange
        );
        this.bots.push(bot);
        this.logger.info('Added bot to simulation', { botId: bot.id, strategy: strategy.name });
        return bot;
    }

    async start() {
        try {
            this.logger.info('Starting simulation');
            this.isRunning = true;
            
            // Add HODL bot as baseline if not already present
            const hasHODL = this.bots.some(bot => bot.strategy.name === 'HODL Baseline');
            if (!hasHODL) {
                const { HODLStrategy } = require('../strategies/HODLStrategy');
                const hodlBot = new (require('./Bot'))(
                    'bot_HODL',
                    new HODLStrategy(),
                    this.config.startBalance,
                    this.config.symbol,
                    this.config.exchange
                );
                this.bots.push(hodlBot);
                this.logger.info('Added HODL baseline bot for comparison');
            }
            
            // Adjust bot balances based on balance mode
            let balancePerBot;
            if (this.config.balanceMode === 'same') {
                // Each bot gets the full starting balance
                balancePerBot = this.config.startBalance;
            } else {
                // Split mode: divide balance equally among all bots
                balancePerBot = this.config.startBalance / this.bots.length;
            }
            
            this.bots.forEach(bot => {
                bot.balance = balancePerBot;
                bot.initialBalance = balancePerBot;
            });
            this.logger.info(`Balance mode: ${this.config.balanceMode}, allocated ${balancePerBot.toFixed(2)} to each of ${this.bots.length} bots`);
            
            await this.loadInitialData();
            
            this.job = schedule.scheduleJob('*/10 * * * * *', async () => {
                if (this.isRunning) {
                    await this.tick();
                }
            });
            
            this.logger.success('Simulation started successfully');
        } catch (error) {
            this.logger.error('Error starting simulation', { error: error.message });
            this.isRunning = false;
        }
    }

    async loadInitialData() {
        try {
            this.logger.info('Loading initial data', { symbol: this.config.symbol, exchange: this.config.exchange });
            const limit = 100;
            
            // For public data, we don't need API keys
            this.exchange.options['defaultType'] = 'spot';
            
            const ohlcv = await this.exchange.fetchOHLCV(
                this.config.symbol,
                this.config.timeframe,
                undefined,
                limit
            );
            
            this.logger.success(`Loaded ${ohlcv.length} candles from exchange`);
            
            this.candles = ohlcv.map(c => ({
                timestamp: c[0],
                open: c[1],
                high: c[2],
                low: c[3],
                close: c[4],
                volume: c[5]
            }));
            
            // Warmup bots with historical data (no trading, just building indicators)
            this.logger.info(`Warming up bots with ${this.candles.length} historical candles`);
            for (const candle of this.candles) {
                this.bots.forEach(bot => {
                    try {
                        bot.warmup(candle);
                    } catch (botError) {
                        this.logger.error(`Error warming up bot ${bot.id}`, { 
                            error: botError.message,
                            strategy: bot.strategy.name,
                            stack: botError.stack
                        });
                        throw botError;
                    }
                });
            }
            this.logger.success('Bots warmed up and ready to trade on new data');
            
            // Warmup complete, will start trading on next tick
            this.isWarmingUp = false;
            
            // Notify all strategies that warmup is complete
            this.bots.forEach(bot => {
                if (bot.strategy.endWarmup) {
                    bot.strategy.endWarmup();
                }
            });
            
            // Emit initial update
            this.emitUpdate();
        } catch (error) {
            this.logger.error('Failed to load data from exchange', { 
                error: error.message,
                exchange: this.config.exchange,
                symbol: this.config.symbol
            });
            this.isRunning = false;
            throw new Error(`Cannot start simulation: Failed to load market data from ${this.config.exchange}. Error: ${error.message}`);
        }
    }
    
    // Mock data is disabled - only use real exchange data
    // useMockData() {
    //     this.logger.info('Generating mock data for simulation');
    //     // ... mock data generation removed ...
    // }

    async tick() {
        try {
            // Fetch latest real data from exchange
            const ohlcv = await this.exchange.fetchOHLCV(
                this.config.symbol,
                this.config.timeframe,
                undefined,
                1  // Get just the latest candle
            );
            
            if (ohlcv && ohlcv.length > 0) {
                const latestData = ohlcv[0];
                const newCandle = {
                    timestamp: latestData[0],
                    open: latestData[1],
                    high: latestData[2],
                    low: latestData[3],
                    close: latestData[4],
                    volume: latestData[5]
                };
                
                // Only add if it's a new candle (different timestamp)
                const lastCandle = this.candles[this.candles.length - 1];
                if (!lastCandle || newCandle.timestamp > lastCandle.timestamp) {
                    this.logger.debug('New candle from exchange', { 
                        price: newCandle.close, 
                        timestamp: new Date(newCandle.timestamp).toISOString() 
                    });
                    
                    this.candles.push(newCandle);
                    if (this.candles.length > 500) {
                        this.candles.shift(); // Keep max 500 candles in memory
                    }
                    
                    this.bots.forEach(bot => {
                        if (!bot.isEliminated) {
                            try {
                                // Mark bot as warmed up after first real update
                                if (!bot.isWarmedUp) {
                                    bot.isWarmedUp = true;
                                    this.logger.debug(`Bot ${bot.id} (${bot.strategy.name}) is now warmed up and ready to trade`);
                                }
                                bot.update(newCandle);
                            } catch (botError) {
                                this.logger.error(`Error updating bot ${bot.id} during tick`, {
                                    error: botError.message,
                                    strategy: bot.strategy.name
                                });
                            }
                        }
                    });
                    
                    // Check for strikes every 24 hours (86400000 ms)
                    this.checkStrikes();
                    
                    this.lastUpdate = Date.now();
                    this.emitUpdate();
                }
            }
        } catch (error) {
            this.logger.error('Error fetching live data', { 
                error: error.message,
                exchange: this.config.exchange,
                symbol: this.config.symbol
            });
        }
    }

    emitUpdate() {
        const data = this.getStatus();
        this.logger.debug('Emitting update', { bots: data.bots.length, candles: data.candles.length });
        const { io } = require('../server');
        io.to(this.id).emit('simulation-update', data);
    }

    checkStrikes() {
        // Skip strike check if strike system is disabled
        if (!this.config.strikeSystem) return;
        
        const now = Date.now();
        const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        
        // Check each bot every 24 hours
        this.bots.forEach(bot => {
            if (bot.isEliminated || bot.strategy.name === 'HODL Baseline') return;
            
            if (now - bot.lastStrikeCheck >= TWENTY_FOUR_HOURS) {
                bot.lastStrikeCheck = now;
                
                // Get HODL performance as baseline
                const hodlBot = this.bots.find(b => b.strategy.name === 'HODL Baseline');
                if (!hodlBot) return;
                
                const hodlReturn = ((hodlBot.balance + (hodlBot.position * hodlBot.lastPrice) - hodlBot.initialBalance) / hodlBot.initialBalance) * 100;
                const botReturn = ((bot.balance + (bot.position * bot.lastPrice) - bot.initialBalance) / bot.initialBalance) * 100;
                
                // If underperforming HODL by 10% or more, give a strike
                if (botReturn < hodlReturn - 10) {
                    bot.strikes++;
                    this.logger.warn(`Strike ${bot.strikes}/3 for ${bot.strategy.name} - Underperforming HODL by ${(hodlReturn - botReturn).toFixed(2)}%`);
                    
                    if (bot.strikes >= 3) {
                        bot.isEliminated = true;
                        bot.status = 'eliminated';
                        this.logger.error(`${bot.strategy.name} eliminated after 3 strikes!`);
                    }
                }
            }
        });
    }
    
    stop() {
        this.isRunning = false;
        if (this.job) {
            this.job.cancel();
            this.job = null;
        }
        this.logger.info('Simulation stopped');
    }

    getStatus() {
        const botsStats = this.bots.map(bot => bot.getStats());
        
        // Calculate total value excluding HODL baseline
        const competingBots = botsStats.filter(bot => bot.strategy !== 'HODL Baseline');
        const totalValue = competingBots.reduce((sum, bot) => sum + bot.currentValue, 0);
        
        // Calculate total initial based on balance mode
        let totalInitial;
        if (this.config.balanceMode === 'same') {
            // Each bot has the full balance
            totalInitial = competingBots.length * this.config.startBalance;
        } else {
            // Split mode: balance was divided among all bots (including HODL)
            totalInitial = competingBots.length * (this.config.startBalance / this.bots.length);
        }
        
        const totalReturn = ((totalValue - totalInitial) / totalInitial) * 100;
        
        // Log bot balances for debugging
        if (this.bots.length > 0 && !this._hasLoggedBotBalances) {
            this._hasLoggedBotBalances = true;
            this.logger.debug('Bot initial balances', {
                configBalance: this.config.startBalance,
                botCount: this.bots.length,
                botBalances: this.bots.map(b => ({
                    id: b.id,
                    initialBalance: b.initialBalance,
                    currentBalance: b.balance
                }))
            });
        }
        
        // Get HODL performance
        const hodlBot = this.bots.find(b => b.strategy.name === 'HODL Baseline');
        const hodlStats = hodlBot ? hodlBot.getStats() : null;
        
        // Sort bots by performance for leaderboard
        const sortedBots = [...botsStats].sort((a, b) => b.totalReturn - a.totalReturn);
        const top3 = sortedBots.slice(0, 3);
        
        // Get all trades from all bots
        const allTrades = [];
        this.bots.forEach(bot => {
            bot.trades.forEach(trade => {
                allTrades.push({
                    ...trade,
                    botId: bot.id,
                    strategy: bot.strategy.name
                });
            });
        });
        // Sort trades by timestamp, most recent first
        allTrades.sort((a, b) => b.timestamp - a.timestamp);
        
        return {
            id: this.id,
            config: this.config,
            isRunning: this.isRunning,
            startTime: this.startTime,
            lastUpdate: this.lastUpdate,
            runtime: Date.now() - this.startTime,
            candles: this.candles.slice(-100),
            bots: botsStats,
            totalValue,
            totalReturn,
            activeBots: this.bots.filter(b => b.status === 'active' && !b.isEliminated && b.strategy.name !== 'HODL Baseline').length,
            eliminatedBots: this.bots.filter(b => b.isEliminated && b.strategy.name !== 'HODL Baseline').length,
            totalTrades: competingBots.reduce((sum, bot) => sum + bot.trades, 0),
            hodlPerformance: hodlStats,
            leaderboard: top3,
            recentTrades: allTrades.slice(0, 50) // Last 50 trades
        };
    }
}

module.exports = Simulation;