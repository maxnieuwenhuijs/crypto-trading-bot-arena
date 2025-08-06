const { Strategy } = require('../core/Strategy');

/**
 * @class SolarSail
 * @description This bot uses the Ichimoku Cloud, a complex indicator that shows support, resistance, and momentum. It buys when the price moves above the 'cloud', signaling a sunny forecast.
 */
class SolarSail extends Strategy {
    constructor(params = { conversion: 9, base: 26, spanB: 52, displacement: 26 }) {
        super('Solar Sail (Ichimoku)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.spanB) {
            return 'HOLD';
        }

        const cloud = this.calculateIchimoku();
        this.indicators = cloud;

        if (candle.close > cloud.spanA && candle.close > cloud.spanB) {
            return 'BUY';
        } else if (candle.close < cloud.spanA && candle.close < cloud.spanB) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateIchimoku() {
        const conversionLine = this.getHighLowAvg(this.params.conversion);
        const baseLine = this.getHighLowAvg(this.params.base);
        const spanA = (conversionLine + baseLine) / 2;

        const pastHistory = this.history.slice(0, this.history.length - this.params.displacement);
        const spanB = this.getHighLowAvg(this.params.spanB, pastHistory);

        return { conversionLine, baseLine, spanA, spanB };
    }

    getHighLowAvg(period, history = this.history) {
        const slice = history.slice(-period);
        const high = Math.max(...slice.map(c => c.high));
        const low = Math.min(...slice.map(c => c.low));
        return (high + low) / 2;
    }
}

module.exports = { SolarSail };
