const { Strategy } = require('../core/Strategy');

/**
 * @class GravityGuard
 * @description A very cautious bot that waits for a strong confirmation of a trend. It uses three moving averages (short, medium, long). It only buys when all three are aligned, pointing upwards.
 */
class GravityGuard extends Strategy {
    constructor(params = { short: 9, medium: 21, long: 55 }) {
        super('Gravity Guard (Triple MA)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.long) {
            return 'HOLD';
        }

        const shortMA = this.calculateMA(this.params.short);
        const mediumMA = this.calculateMA(this.params.medium);
        const longMA = this.calculateMA(this.params.long);

        this.indicators = { shortMA, mediumMA, longMA };

        if (shortMA > mediumMA && mediumMA > longMA) {
            return 'BUY';
        } else if (shortMA < mediumMA && mediumMA < longMA) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateMA(period) {
        const prices = this.history.slice(-period).map(c => c.close);
        return prices.reduce((sum, price) => sum + price, 0) / prices.length;
    }
}

module.exports = { GravityGuard };
