const { Strategy } = require('../core/Strategy');

/**
 * @class CosmicCrossover
 * @description Watches for when short-term price momentum overtakes long-term momentum. It's like a rocket launch – we buy when the fast rocket (short-term) crosses above the slower one (long-term).
 */
class CosmicCrossover extends Strategy {
    constructor(params = { shortPeriod: 12, longPeriod: 26, signalPeriod: 9 }) {
        super('Cosmic Crossover (MACD)', params);
        this.macdLine = [];
        this.signalLine = [];
        this.histogram = [];
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.longPeriod) {
            return 'HOLD';
        }

        const { macd, signal, histogram } = this.calculateMACD();
        this.macdLine.push(macd);
        this.signalLine.push(signal);
        this.histogram.push(histogram);

        this.indicators = { macd, signal, histogram };

        if (this.macdLine.length < 2) {
            return 'HOLD';
        }

        const prevMacd = this.macdLine[this.macdLine.length - 2];
        const prevSignal = this.signalLine[this.signalLine.length - 2];

        if (prevMacd < prevSignal && macd > signal) {
            return 'BUY';
        } else if (prevMacd > prevSignal && macd < signal) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateMACD() {
        const longEMA = this.calculateEMA(this.params.longPeriod);
        const shortEMA = this.calculateEMA(this.params.shortPeriod);
        const macd = shortEMA - longEMA;

        const signalEMA = this.calculateSignalEMA(macd);
        const histogram = macd - signalEMA;

        return { macd, signal: signalEMA, histogram };
    }

    calculateEMA(period) {
        const prices = this.history.slice(-period).map(c => c.close);
        const k = 2 / (period + 1);
        return prices.reduce((ema, price) => (price * k) + (ema * (1 - k)));
    }

    calculateSignalEMA(macd) {
        const macdHistory = this.macdLine.slice(-this.params.signalPeriod);
        macdHistory.push(macd);
        if (macdHistory.length < this.params.signalPeriod) {
            return macdHistory.reduce((a, b) => a + b, 0) / macdHistory.length;
        }
        const k = 2 / (this.params.signalPeriod + 1);
        return macdHistory.reduce((ema, val) => (val * k) + (ema * (1 - k)));
    }
}

module.exports = { CosmicCrossover };
