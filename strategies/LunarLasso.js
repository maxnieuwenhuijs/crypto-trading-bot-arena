const { Strategy } = require('../core/Strategy');

/**
 * @class LunarLasso
 * @description A mean reversion bot. It assumes that prices will always return to their average. It buys when the price is far below the average and sells when it's far above.
 */
class LunarLasso extends Strategy {
    constructor(params = { period: 50, devFactor: 2 }) {
        super('Lunar Lasso (Mean Reversion)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const { ma, upper, lower } = this.getBands();
        this.indicators = { ma, upper, lower };

        if (candle.close < lower) {
            return 'BUY';
        } else if (candle.close > upper) {
            return 'SELL';
        }

        return 'HOLD';
    }

    getBands() {
        const prices = this.history.slice(-this.params.period).map(c => c.close);
        const ma = prices.reduce((a, b) => a + b, 0) / prices.length;
        const stdDev = Math.sqrt(prices.map(p => Math.pow(p - ma, 2)).reduce((a, b) => a + b, 0) / prices.length);
        return {
            ma,
            upper: ma + (stdDev * this.params.devFactor),
            lower: ma - (stdDev * this.params.devFactor)
        };
    }
}

module.exports = { LunarLasso };
