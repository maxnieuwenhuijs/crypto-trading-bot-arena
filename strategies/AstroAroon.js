const { Strategy } = require('../core/Strategy');

/**
 * @class AstroAroon
 * @description This bot is excellent at spotting the early signs of a trend. It has an 'up' line and a 'down' line. When the 'up' line is strong and the 'down' line is weak, it's a buy signal.
 */
class AstroAroon extends Strategy {
    constructor(params = { period: 25 }) {
        super('Astro Aroon', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const { aroonUp, aroonDown } = this.calculateAroon();
        this.indicators = { aroonUp, aroonDown };

        if (aroonUp > 70 && aroonDown < 30) {
            return 'BUY';
        } else if (aroonDown > 70 && aroonUp < 30) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateAroon() {
        const period = this.params.period;
        const slice = this.history.slice(-period);
        const highPoints = slice.map(c => c.high);
        const lowPoints = slice.map(c => c.low);

        const daysSinceHigh = highPoints.length - highPoints.indexOf(Math.max(...highPoints)) - 1;
        const daysSinceLow = lowPoints.length - lowPoints.indexOf(Math.min(...lowPoints)) - 1;

        const aroonUp = ((period - daysSinceHigh) / period) * 100;
        const aroonDown = ((period - daysSinceLow) / period) * 100;

        return { aroonUp, aroonDown };
    }
}

module.exports = { AstroAroon };
