const { Strategy } = require('../core/Strategy');

/**
 * @class SupernovaSurge
 * @description Tracks when an asset is 'overbought' or 'oversold'. It's like a market sentiment gauge. We buy when everyone is scared (oversold) and sell when everyone is greedy (overbought).
 */
class SupernovaSurge extends Strategy {
    constructor(params = { period: 14, overbought: 80, oversold: 20 }) {
        super('Supernova Surge (Stochastic)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const { k, d } = this.calculateStochastic();
        this.indicators = { k, d };

        if (k < this.params.oversold && d < this.params.oversold && k > d) {
            return 'BUY';
        } else if (k > this.params.overbought && d > this.params.overbought && k < d) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateStochastic() {
        const periodSlice = this.history.slice(-this.params.period);
        const lowestLow = Math.min(...periodSlice.map(c => c.low));
        const highestHigh = Math.max(...periodSlice.map(c => c.high));
        const currentClose = this.history[this.history.length - 1].close;

        const k = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;

        // Simple moving average of %K for %D
        const kValues = this.history.slice(-this.params.period).map((c, i, arr) => {
            const slice = arr.slice(i - this.params.period + 1, i + 1);
            if (slice.length < this.params.period) return 50; // default
            const ll = Math.min(...slice.map(c => c.low));
            const hh = Math.max(...slice.map(c => c.high));
            return ((c.close - ll) / (hh - ll)) * 100;
        });
        const d = kValues.slice(-3).reduce((a, b) => a + b, 0) / 3;

        return { k, d };
    }
}

module.exports = { SupernovaSurge };
