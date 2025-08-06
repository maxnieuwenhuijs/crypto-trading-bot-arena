const { Strategy } = require('../core/Strategy');

/**
 * @class GorillaWithDarts
 * @description 🦍🎯 High-risk, high-reward strategy that throws darts randomly but aggressively.
 * This gorilla wants to get rich quick! Uses volatile indicators and trades frequently.
 * Combines multiple aggressive signals: short-term momentum, volatility breakouts, and YOLO mode.
 */
class GorillaWithDarts extends Strategy {
    constructor() {
        super('🦍 Gorilla with Darts', {
            shortMA: 3,      // Ultra-short moving average
            longMA: 7,       // Still short for quick signals
            rsiPeriod: 6,    // Short RSI for quick overbought/oversold
            volatilityThreshold: 0.5,  // Low threshold for more trades
            yoloChance: 0.15, // 15% chance to just YOLO trade
            greedLevel: 95,   // Use 95% of balance when buying (greedy!)
            fearLevel: 0.02   // Sell quickly on small drops (2%)
        });
        this.lastTradeTime = 0;
        this.minTimeBetweenTrades = 60000; // At least 1 minute between trades
        this.consecutiveWins = 0;
        this.isFeeling = 'AGGRESSIVE'; // AGGRESSIVE, GREEDY, FEARFUL, YOLO
    }

    analyze(candle) {
        this.addCandle(candle);
        
        // Not enough data yet, but gorilla is impatient!
        if (this.history.length < this.params.longMA) {
            // 20% chance to YOLO buy even without data
            if (Math.random() < 0.2) {
                return 'BUY';
            }
            return 'HOLD';
        }

        const now = Date.now();
        const timeSinceLastTrade = now - this.lastTradeTime;
        
        // Don't trade too frequently (but gorilla is impatient)
        if (timeSinceLastTrade < this.minTimeBetweenTrades) {
            return 'HOLD';
        }

        // Calculate indicators
        const signals = this.calculateSignals();
        
        // YOLO mode - random dart throw!
        if (Math.random() < this.params.yoloChance) {
            this.isFeeling = 'YOLO';
            this.lastTradeTime = now;
            // 60% buy, 40% sell when YOLO
            return Math.random() < 0.6 ? 'BUY' : 'SELL';
        }

        // Aggressive trading based on multiple signals
        let bullishSignals = 0;
        let bearishSignals = 0;

        // Momentum signal
        if (signals.momentum > 0) bullishSignals++;
        if (signals.momentum < 0) bearishSignals++;

        // MA crossover signal
        if (signals.shortMA > signals.longMA) bullishSignals++;
        if (signals.shortMA < signals.longMA) bearishSignals++;

        // RSI signal
        if (signals.rsi < 30) bullishSignals += 2; // Double weight for oversold
        if (signals.rsi > 70) bearishSignals += 2; // Double weight for overbought

        // Volatility breakout signal
        if (signals.volatilityBreakout === 'UP') bullishSignals += 2;
        if (signals.volatilityBreakout === 'DOWN') bearishSignals += 2;

        // Price action signal (gorilla likes round numbers)
        const priceStr = candle.close.toString();
        if (priceStr.endsWith('00') || priceStr.endsWith('000')) {
            // Round number, gorilla gets excited!
            bullishSignals++;
        }

        // Gorilla's emotional decision
        if (this.consecutiveWins >= 3) {
            this.isFeeling = 'GREEDY';
            bullishSignals += 2; // Get more aggressive after wins
        }

        // Make decision based on signals
        if (bullishSignals >= 4) {
            this.isFeeling = 'AGGRESSIVE';
            this.lastTradeTime = now;
            return 'BUY';
        } else if (bearishSignals >= 3) {
            this.isFeeling = 'FEARFUL';
            this.lastTradeTime = now;
            return 'SELL';
        }

        // Check for stop loss (gorilla panics easily)
        const lastCandle = this.history[this.history.length - 2];
        if (lastCandle) {
            const priceChange = (candle.close - lastCandle.close) / lastCandle.close;
            if (priceChange < -this.params.fearLevel) {
                this.isFeeling = 'FEARFUL';
                this.lastTradeTime = now;
                return 'SELL'; // Panic sell!
            }
        }

        return 'HOLD';
    }

    calculateSignals() {
        const prices = this.history.slice(-Math.max(this.params.longMA, this.params.rsiPeriod)).map(c => c.close);
        
        // Short and long MA
        const shortMA = prices.slice(-this.params.shortMA).reduce((a, b) => a + b, 0) / this.params.shortMA;
        const longMA = prices.slice(-this.params.longMA).reduce((a, b) => a + b, 0) / this.params.longMA;
        
        // Momentum
        const momentum = prices[prices.length - 1] - prices[0];
        
        // RSI
        const rsi = this.calculateRSI(prices);
        
        // Volatility
        const returns = [];
        for (let i = 1; i < prices.length; i++) {
            returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
        }
        const volatility = Math.sqrt(returns.map(r => r * r).reduce((a, b) => a + b, 0) / returns.length);
        
        // Volatility breakout
        let volatilityBreakout = 'NONE';
        if (volatility > this.params.volatilityThreshold / 100) {
            const lastReturn = returns[returns.length - 1];
            volatilityBreakout = lastReturn > 0 ? 'UP' : 'DOWN';
        }
        
        this.indicators = {
            shortMA,
            longMA,
            momentum,
            rsi,
            volatility: volatility * 100,
            volatilityBreakout,
            feeling: this.isFeeling
        };
        
        return this.indicators;
    }

    calculateRSI(prices) {
        if (prices.length < 2) return 50;
        
        const gains = [];
        const losses = [];
        
        for (let i = 1; i < prices.length; i++) {
            const change = prices[i] - prices[i - 1];
            if (change > 0) {
                gains.push(change);
                losses.push(0);
            } else {
                gains.push(0);
                losses.push(Math.abs(change));
            }
        }
        
        const avgGain = gains.reduce((a, b) => a + b, 0) / gains.length;
        const avgLoss = losses.reduce((a, b) => a + b, 0) / losses.length;
        
        if (avgLoss === 0) return 100;
        
        const rs = avgGain / avgLoss;
        const rsi = 100 - (100 / (1 + rs));
        
        return rsi;
    }

    getDescription() {
        return `🦍🎯 High-risk/high-reward aggressive trader
        • Throws darts (trades) frequently and aggressively
        • Uses 95% of balance on trades (greedy!)
        • Combines momentum, volatility, and YOLO signals
        • 15% chance to make random trades
        • Emotional trading based on wins/losses
        • Quick to panic sell on 2% drops
        • Loves round numbers
        • Current mood: ${this.isFeeling}`;
    }
}

module.exports = { GorillaWithDarts };