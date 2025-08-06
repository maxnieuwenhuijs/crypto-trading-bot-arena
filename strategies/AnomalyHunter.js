const { Strategy } = require('../core/Strategy');

/**
 * @class AnomalyHunter
 * @description This bot looks for strange price behavior. It calculates the standard deviation of returns and buys when there's an unusually large positive move, treating it as a signal.
 */
class AnomalyHunter extends Strategy {
    constructor(params = { period: 20, stdDevThreshold: 2.5 }) {
        super('Anomaly Hunter (Std Dev)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const { mean, stdDev } = this.calculateStats();
        const currentReturn = (candle.close - this.history[this.history.length - 2].close) / this.history[this.history.length - 2].close;
        this.indicators = { mean, stdDev, currentReturn };

        if (currentReturn > mean + (stdDev * this.params.stdDevThreshold)) {
            return 'BUY';
        }

        return 'HOLD';
    }

    calculateStats() {
        const returns = [];
        for (let i = 1; i < this.history.length; i++) {
            returns.push((this.history[i].close - this.history[i - 1].close) / this.history[i - 1].close);
        }
        const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
        const stdDev = Math.sqrt(returns.map(r => Math.pow(r - mean, 2)).reduce((a, b) => a + b, 0) / returns.length);
        return { mean, stdDev };
    }
}

module.exports = { AnomalyHunter };
