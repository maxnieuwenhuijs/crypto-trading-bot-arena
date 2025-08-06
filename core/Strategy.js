class Strategy {
    constructor(name, params = {}) {
        this.name = name;
        this.params = params;
        this.indicators = {};
        this.history = [];
        this.maxHistory = 100;
    }

    addCandle(candle) {
        this.history.push(candle);
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
    }

    analyze(candle) {
        this.addCandle(candle);
        return 'HOLD';
    }

    getIndicators() {
        return this.indicators;
    }

    reset() {
        this.history = [];
        this.indicators = {};
    }
}

class MACrossoverStrategy extends Strategy {
    constructor(params = { shortPeriod: 10, longPeriod: 20 }) {
        super('MA Crossover', params);
        this.shortMA = [];
        this.longMA = [];
    }

    analyze(candle) {
        this.addCandle(candle);
        
        if (this.history.length < this.params.longPeriod) {
            return 'HOLD';
        }

        const shortMA = this.calculateMA(this.params.shortPeriod);
        const longMA = this.calculateMA(this.params.longPeriod);
        
        this.shortMA.push(shortMA);
        this.longMA.push(longMA);
        
        if (this.shortMA.length < 2) {
            return 'HOLD';
        }

        const prevShortMA = this.shortMA[this.shortMA.length - 2];
        const prevLongMA = this.longMA[this.longMA.length - 2];

        this.indicators = { shortMA, longMA };

        if (prevShortMA <= prevLongMA && shortMA > longMA) {
            return 'BUY';
        } else if (prevShortMA >= prevLongMA && shortMA < longMA) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateMA(period) {
        const prices = this.history.slice(-period).map(c => c.close);
        return prices.reduce((sum, price) => sum + price, 0) / prices.length;
    }
}

class RSIStrategy extends Strategy {
    constructor(params = { period: 14, oversold: 30, overbought: 70 }) {
        super('RSI', params);
        this.rsiValues = [];
    }

    analyze(candle) {
        this.addCandle(candle);
        
        if (this.history.length < this.params.period + 1) {
            return 'HOLD';
        }

        const rsi = this.calculateRSI();
        this.rsiValues.push(rsi);
        
        this.indicators = { rsi };

        if (rsi < this.params.oversold) {
            return 'BUY';
        } else if (rsi > this.params.overbought) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateRSI() {
        const prices = this.history.slice(-this.params.period - 1).map(c => c.close);
        let gains = 0;
        let losses = 0;

        for (let i = 1; i < prices.length; i++) {
            const diff = prices[i] - prices[i - 1];
            if (diff > 0) {
                gains += diff;
            } else {
                losses += Math.abs(diff);
            }
        }

        const avgGain = gains / this.params.period;
        const avgLoss = losses / this.params.period;
        
        if (avgLoss === 0) return 100;
        
        const rs = avgGain / avgLoss;
        return 100 - (100 / (1 + rs));
    }
}

class BollingerBandsStrategy extends Strategy {
    constructor(params = { period: 20, stdDev: 2 }) {
        super('Bollinger Bands', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const { middle, upper, lower } = this.calculateBollingerBands();
        const price = candle.close;
        
        this.indicators = { middle, upper, lower, price };

        if (price < lower) {
            return 'BUY';
        } else if (price > upper) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateBollingerBands() {
        const prices = this.history.slice(-this.params.period).map(c => c.close);
        const middle = prices.reduce((sum, p) => sum + p, 0) / prices.length;
        
        const variance = prices.reduce((sum, p) => sum + Math.pow(p - middle, 2), 0) / prices.length;
        const stdDev = Math.sqrt(variance);
        
        return {
            middle,
            upper: middle + (stdDev * this.params.stdDev),
            lower: middle - (stdDev * this.params.stdDev)
        };
    }
}

module.exports = {
    Strategy,
    MACrossoverStrategy,
    RSIStrategy,
    BollingerBandsStrategy
};