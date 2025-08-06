const { Strategy } = require('../core/Strategy');

/**
 * @class PulsarPivot
 * @description This bot calculates daily pivot points, which are levels of support and resistance. It buys when the price crosses above the main pivot point, suggesting a bullish day.
 */
class PulsarPivot extends Strategy {
    constructor(params = {}) {
        super('Pulsar Pivot', params);
        this.pivots = {};
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < 2) {
            return 'HOLD';
        }

        // Assume new day if timestamp crosses midnight
        const today = new Date(candle.timestamp).setHours(0, 0, 0, 0);
        const yesterday = new Date(this.history[this.history.length - 2].timestamp).setHours(0, 0, 0, 0);

        if (today > yesterday) {
            this.calculatePivots();
        }

        this.indicators = this.pivots;

        if (this.pivots.p && candle.close > this.pivots.p) {
            return 'BUY';
        } else if (this.pivots.p && candle.close < this.pivots.p) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculatePivots() {
        const yesterday = this.history[this.history.length - 2];
        const p = (yesterday.high + yesterday.low + yesterday.close) / 3;
        const r1 = (2 * p) - yesterday.low;
        const s1 = (2 * p) - yesterday.high;
        this.pivots = { p, r1, s1 };
    }
}

module.exports = { PulsarPivot };
