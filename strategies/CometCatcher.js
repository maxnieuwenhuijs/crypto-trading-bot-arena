const { Strategy } = require('../core/Strategy');

/**
 * @class CometCatcher
 * @description This bot looks for breakouts. When the price smashes through a recent high, it buys, hoping to ride the new upward trend. It's a high-risk, high-reward strategy.
 */
class CometCatcher extends Strategy {
    constructor(params = { period: 20 }) {
        super('Comet Catcher (Breakout)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const highestHigh = Math.max(...this.history.slice(0, -1).map(c => c.high));
        this.indicators = { highestHigh };

        if (candle.close > highestHigh) {
            return 'BUY';
        }

        return 'HOLD';
    }
}

module.exports = { CometCatcher };
