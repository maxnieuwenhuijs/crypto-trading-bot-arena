const { Strategy } = require('../core/Strategy');

/**
 * @class QuasarQuake
 * @description This bot thrives on chaos. It measures volatility. When the market is quiet, it does nothing. When the market starts shaking (high volatility), it buys, expecting a big move.
 */
class QuasarQuake extends Strategy {
    constructor(params = { period: 14, threshold: 0.02 }) {
        super('Quasar Quake (ATR)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const atr = this.calculateATR();
        this.indicators = { atr };

        if (atr > this.params.threshold) {
            return 'BUY';
        }

        return 'HOLD';
    }

    calculateATR() {
        const period = this.params.period;
        let trs = [];
        for (let i = 1; i < this.history.length; i++) {
            const c = this.history[i];
            const p = this.history[i - 1];
            const tr = Math.max(c.high - c.low, Math.abs(c.high - p.close), Math.abs(c.low - p.close));
            trs.push(tr);
        }

        const atr = trs.slice(-period).reduce((a, b) => a + b, 0) / period;
        const lastCandle = this.history[this.history.length - 1];
        return atr / lastCandle.close; // Return as a percentage of price
    }
}

module.exports = { QuasarQuake };
