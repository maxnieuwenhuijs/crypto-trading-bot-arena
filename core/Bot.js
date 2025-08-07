class Bot {
    constructor(id, strategy, balance = 10000, symbol = 'BTC/USDT') {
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
        
        if (signal === 'BUY' && this.position === 0) {
            this.buy(candle.close, candle.timestamp);
        } else if (signal === 'SELL' && this.position > 0) {
            this.sell(candle.close, candle.timestamp);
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

    buy(price, timestamp) {
        const amount = this.balance * 0.95;
        this.position = amount / price;
        this.balance -= amount;
        this.entryPrice = price;
        
        this.trades.push({
            type: 'BUY',
            price,
            amount: this.position,
            timestamp,
            balance: this.balance
        });
    }

    sell(price, timestamp) {
        const amount = this.position * price;
        this.balance += amount;
        const profit = (price - this.entryPrice) * this.position;
        this.totalProfit += profit;
        
        this.trades.push({
            type: 'SELL',
            price,
            amount: this.position,
            timestamp,
            balance: this.balance,
            profit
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
            const wins = this.trades.filter(t => t.type === 'SELL' && t.profit > 0).length;
            const losses = this.trades.filter(t => t.type === 'SELL' && t.profit <= 0).length;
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
        const totalReturn = ((currentValue - this.initialBalance) / this.initialBalance) * 100;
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
            totalReturn,  // Total return percentage
            totalProfit: this.totalProfit,  // Realized profit from closed trades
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