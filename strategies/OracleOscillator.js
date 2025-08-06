const { Strategy } = require('../core/Strategy');

/**
 * @class OracleOscillator
 * @description This bot tries to predict future price by looking at the 'Awesome Oscillator', which compares recent momentum with longer-term momentum. It buys when the oscillator turns from negative to positive.
 */
class OracleOscillator extends Strategy {
    constructor(params = { shortPeriod: 5, longPeriod: 34 }) {
        super('Oracle Oscillator (Awesome Oscillator)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.longPeriod) {
            return 'HOLD';
        }

        const ao = this.calculateAwesomeOscillator();
        this.indicators = { ao };

        if (this.history.length > this.params.longPeriod + 1) {
            const prevAo = this.calculateAwesomeOscillator(this.history.slice(0, -1));
            if (prevAo < 0 && ao > 0) {
                return 'BUY';
            } else if (prevAo > 0 && ao < 0) {
                return 'SELL';
            }
        }

        return 'HOLD';
    }

    calculateAwesomeOscillator(history = this.history) {
        const midpoints = history.map(c => (c.high + c.low) / 2);
        const shortMA = this.calculateMA(midpoints.slice(-this.params.shortPeriod));
        const longMA = this.calculateMA(midpoints.slice(-this.params.longPeriod));
        return shortMA - longMA;
    }

    calculateMA(data) {
        return data.reduce((a, b) => a + b, 0) / data.length;
    }
}

module.exports = { OracleOscillator };
