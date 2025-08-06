const { Strategy } = require('../core/Strategy');

/**
 * @class WarpDrive
 * @description This bot uses the Rate of Change (ROC). It's similar to the Momentum Moonshot but measures the percentage change. If the price is accelerating upwards, it buys.
 */
class WarpDrive extends Strategy {
    constructor(params = { period: 12 }) {
        super('Warp Drive (ROC)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const roc = this.calculateROC();
        this.indicators = { roc };

        if (roc > 5) { // 5% increase
            return 'BUY';
        } else if (roc < -5) { // 5% decrease
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateROC() {
        const priorPrice = this.history[this.history.length - this.params.period].close;
        const currentPrice = this.history[this.history.length - 1].close;
        return ((currentPrice - priorPrice) / priorPrice) * 100;
    }
}

module.exports = { WarpDrive };
