const { Strategy } = require('../core/Strategy');

/**
 * @class InterstellarInvestor
 * @description A long-term trend follower. It uses a very long moving average to ignore short-term noise. It buys when the price is above its long-term average and sells when it's below.
 */
class InterstellarInvestor extends Strategy {
    constructor(params = { period: 200 }) {
        super('Interstellar Investor (Long-Term MA)', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < this.params.period) {
            return 'HOLD';
        }

        const longMA = this.calculateMA(this.params.period);
        this.indicators = { longMA };

        if (candle.close > longMA) {
            return 'BUY';
        } else if (candle.close < longMA) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateMA(period) {
        const prices = this.history.slice(-period).map(c => c.close);
        return prices.reduce((sum, price) => sum + price, 0) / prices.length;
    }
}

module.exports = { InterstellarInvestor };
