const { Strategy } = require('../core/Strategy');

/**
 * @class CelestialCenturion
 * @description A defensive bot that sets up a trailing stop-loss. It lets you ride a trend up, but if the price falls by a certain percentage from its peak, it sells. It's like having a personal bodyguard for your profits.
 */
class CelestialCenturion extends Strategy {
    constructor(params = { trail: 0.10 }) {
        super('Celestial Centurion (Trailing Stop)', params);
        this.highestPrice = 0;
        this.bought = false;
    }

    analyze(candle) {
        this.addCandle(candle);

        if (!this.bought) {
            this.bought = true;
            this.highestPrice = candle.close;
            return 'BUY';
        }

        if (candle.close > this.highestPrice) {
            this.highestPrice = candle.close;
        }

        const stopPrice = this.highestPrice * (1 - this.params.trail);
        this.indicators = { highestPrice: this.highestPrice, stopPrice };

        if (candle.close < stopPrice) {
            this.bought = false; // Reset
            this.highestPrice = 0;
            return 'SELL';
        }

        return 'HOLD';
    }
}

module.exports = { CelestialCenturion };
