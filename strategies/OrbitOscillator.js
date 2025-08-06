const { Strategy } = require('../core/Strategy');

/**
 * @class OrbitOscillator
 * @description This bot measures how far the price has moved from its recent average. If it moves too far one way, it expects it to snap back, like a rubber band. It buys the dips and sells the rips.
 */
class OrbitOscillator extends Strategy {
    constructor(params = { period: 20, threshold: 1.5 }) {
        super('Orbit Oscillator (Price Oscillator)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const oscillator = this.calculatePriceOscillator();
        this.indicators = { oscillator };

        if (oscillator < -this.params.threshold) {
            return 'BUY';
        } else if (oscillator > this.params.threshold) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculatePriceOscillator() {
        const prices = this.history.map(c => c.close);
        const shortMA = this.calculateMA(prices.slice(-this.params.period / 2));
        const longMA = this.calculateMA(prices.slice(-this.params.period));
        return ((shortMA - longMA) / longMA) * 100;
    }

    calculateMA(data) {
        return data.reduce((a, b) => a + b, 0) / data.length;
    }
}

module.exports = { OrbitOscillator };
