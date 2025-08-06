const { Strategy } = require('../core/Strategy');

/**
 * @class StarshipStoch
 * @description A more sensitive version of the SupernovaSurge. It uses two lines that cross to signal buy or sell, making it quicker to react to market changes.
 */
class StarshipStoch extends Strategy {
    constructor(params = { period: 14, kPeriod: 3, dPeriod: 3 }) {
        super('StarshipStoch (Full Stochastic)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period + this.params.kPeriod) {
            return 'HOLD';
        }

        const { k, d } = this.calculateFullStochastic();
        this.indicators = { k, d };

        if (k > d && k < 20) {
            return 'BUY';
        } else if (k < d && k > 80) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateFullStochastic() {
        const kValues = [];
        for (let i = this.params.period; i < this.history.length; i++) {
            const slice = this.history.slice(i - this.params.period, i);
            const lowestLow = Math.min(...slice.map(c => c.low));
            const highestHigh = Math.max(...slice.map(c => c.high));
            const k = ((this.history[i].close - lowestLow) / (highestHigh - lowestLow)) * 100;
            kValues.push(k);
        }

        const kMA = this.calculateMA(kValues, this.params.kPeriod);
        const dMA = this.calculateMA(kMA, this.params.dPeriod);

        return { k: kMA.slice(-1)[0], d: dMA.slice(-1)[0] };
    }

    calculateMA(data, period) {
        const result = [];
        for (let i = period - 1; i < data.length; i++) {
            const slice = data.slice(i - period + 1, i + 1);
            result.push(slice.reduce((a, b) => a + b, 0) / period);
        }
        return result;
    }
}

module.exports = { StarshipStoch };
