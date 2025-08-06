const { Strategy } = require('../core/Strategy');

/**
 * @class MomentumMoonshot
 * @description This bot is a pure thrill-seeker. It measures the speed of price changes. If the price is rocketing up, it jumps on for the ride, and if it's crashing, it gets out fast.
 */
class MomentumMoonshot extends Strategy {
    constructor(params = { period: 14 }) {
        super('Momentum Moonshot', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const momentum = this.calculateMomentum();
        this.indicators = { momentum };

        if (momentum > 0) {
            return 'BUY';
        } else if (momentum < 0) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateMomentum() {
        const prices = this.history.map(c => c.close);
        const priorPrice = prices[prices.length - this.params.period];
        const currentPrice = prices[prices.length - 1];
        return currentPrice - priorPrice;
    }
}

module.exports = { MomentumMoonshot };
