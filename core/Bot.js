const GasFeeCalculator = require('./GasFeeCalculator');

class Bot {
    constructor(id, strategy, balance = 10000, symbol = 'BTC/USDT', exchange = 'binance') {
        this.id = id;
        this.strategy = strategy;
        this.symbol = symbol;
        this.balance = balance;
        this.initialBalance = balance;
        this.position = 0;
        this.trades = [];
        this.performance = [];
        this.status = 'active';
        this.lastPrice = 0;
        this.entryPrice = 0;
        this.totalProfit = 0;
        this.winRate = 0;
        this.maxDrawdown = 0;
        this.sharpeRatio = 0;
        this.totalGasFees = 0;
        this.exchange = exchange;
        this.gasFeeCalculator = new GasFeeCalculator(exchange);
        
        // Strike system
        this.strikes = 0;
        this.lastStrikeCheck = Date.now();
        this.dailyPerformance = [];
        this.isEliminated = false;
        
        // Warmup tracking
        this.isWarmedUp = false;
        this.warmupCandles = 0;
    }

    update(candle) {
        this.lastPrice = candle.close;
        const signal = this.strategy.analyze(candle);
        
        // Log trading signals for debugging
        if (signal !== 'HOLD') {
            console.log(`[${new Date().toISOString()}] Bot ${this.id} (${this.strategy.name}): Signal=${signal}, Position=${this.position}, Balance=${this.balance.toFixed(2)}`);
        }
        
        if (signal === 'BUY' && this.position === 0 && this.balance > 0) {
            const amount = this.balance * 0.95;
            const fees = this.gasFeeCalculator.calculateTradingFee(amount, 'BUY', false);
            console.log(`[${new Date().toISOString()}] Bot ${this.id} (${this.strategy.name}): Executing BUY at ${candle.close} (Fee: $${fees.totalFee.toFixed(2)})`);
            this.buy(candle.close, candle.timestamp, fees.totalFee);
        } else if (signal === 'SELL' && this.position > 0) {
            const amount = this.position * candle.close;
            const fees = this.gasFeeCalculator.calculateTradingFee(amount, 'SELL', false);
            console.log(`[${new Date().toISOString()}] Bot ${this.id} (${this.strategy.name}): Executing SELL at ${candle.close} (Fee: $${fees.totalFee.toFixed(2)})`);
            this.sell(candle.close, candle.timestamp, fees.totalFee);
        }
        
        this.updatePerformance(candle.timestamp);
    }
    
    // Warmup method - only builds indicators without trading
    warmup(candle) {
        this.lastPrice = candle.close;
        this.warmupCandles++;
        // Just analyze to build up indicators, don't act on signals
        this.strategy.analyze(candle);
        
        // Mark as warmed up after 20 candles (typical for most indicators)
        if (this.warmupCandles >= 20) {
            this.isWarmedUp = true;
        }
    }

    buy(price, timestamp, gasFee = 0) {
        const amount = this.balance * 0.95;
        const totalCost = amount + gasFee;
        
        if (totalCost > this.balance) {
            console.log(`[${new Date().toISOString()}] Bot ${this.id}: Cannot buy - insufficient balance for trade + fees`);
            return;
        }
        
        this.position = amount / price;
        this.balance -= totalCost;
        this.entryPrice = price;
        this.totalGasFees = (this.totalGasFees || 0) + gasFee;
        
        this.trades.push({
            type: 'BUY',
            price,
            amount: this.position,
            timestamp,
            balance: this.balance,
            gasFee,
            totalCost
        });
    }

    sell(price, timestamp, gasFee = 0) {
        const grossAmount = this.position * price;
        const netAmount = grossAmount - gasFee;
        this.balance += netAmount;
        const grossProfit = (price - this.entryPrice) * this.position;
        const netProfit = grossProfit - gasFee;
        this.totalProfit += netProfit;
        this.totalGasFees = (this.totalGasFees || 0) + gasFee;
        
        this.trades.push({
            type: 'SELL',
            price,
            amount: this.position,
            timestamp,
            balance: this.balance,
            grossProfit,
            netProfit,
            gasFee
        });
        
        this.position = 0;
        this.entryPrice = 0;
    }

    updatePerformance(timestamp) {
        const currentValue = this.balance + (this.position * this.lastPrice);
        const returnPct = ((currentValue - this.initialBalance) / this.initialBalance) * 100;
        
        this.performance.push({
            timestamp,
            value: currentValue,
            balance: this.balance,
            position: this.position,
            returnPct
        });
        
        // Keep only last 100 performance records
        if (this.performance.length > 100) {
            this.performance.shift();
        }
        
        this.calculateMetrics();
    }

    calculateMetrics() {
        if (this.trades.length > 0) {
            const wins = this.trades.filter(t => t.type === 'SELL' && t.netProfit > 0).length;
            const losses = this.trades.filter(t => t.type === 'SELL' && t.netProfit <= 0).length;
            this.winRate = wins / (wins + losses) * 100 || 0;
        }
        
        if (this.performance.length > 0) {
            const values = this.performance.map(p => p.value);
            const peak = Math.max(...values);
            const currentValue = values[values.length - 1];
            this.maxDrawdown = ((peak - currentValue) / peak) * 100;
        }
    }

    getStats() {
        const currentValue = this.balance + (this.position * this.lastPrice);
        const netValue = currentValue - this.totalGasFees;
        const totalReturn = ((currentValue - this.initialBalance) / this.initialBalance) * 100;
        const netReturn = ((netValue - this.initialBalance) / this.initialBalance) * 100;
        const investedAmount = this.position > 0 ? this.position * this.entryPrice : 0;
        const unrealizedPnL = this.position > 0 ? (this.position * this.lastPrice) - investedAmount : 0;
        const unrealizedPnLPercent = investedAmount > 0 ? (unrealizedPnL / investedAmount) * 100 : 0;
        
        // Get strategy description
        const { strategyDescriptions } = require('../strategies/descriptions');
        const description = strategyDescriptions[this.strategy.name] || 'No description available';
        
        return {
            id: this.id,
            strategy: this.strategy.name,
            description: description,
            balance: this.balance,  // Cash balance
            position: this.position,  // Amount of crypto held
            investedAmount,  // How much was invested in current position
            currentPositionValue: this.position * this.lastPrice,  // Current value of position
            unrealizedPnL,  // Unrealized profit/loss on current position
            unrealizedPnLPercent,  // Unrealized P&L as percentage
            currentValue,  // Total value (cash + position)
            netValue,  // Total value minus gas fees
            totalReturn,  // Total return percentage
            netReturn,  // Net return after gas fees
            totalProfit: this.totalProfit,  // Realized profit from closed trades
            totalGasFees: this.totalGasFees,  // Total gas fees paid
            netProfit: this.totalProfit - this.totalGasFees,  // Net profit after fees
            trades: this.trades.length,
            winRate: this.winRate,
            maxDrawdown: this.maxDrawdown,
            status: this.status,
            lastPrice: this.lastPrice,
            entryPrice: this.entryPrice,
            initialBalance: this.initialBalance,
            strikes: this.strikes,
            isEliminated: this.isEliminated,
            performance: this.performance.slice(-50) // Send only last 50 performance points
        };
    }
}

module.exports = Bot;