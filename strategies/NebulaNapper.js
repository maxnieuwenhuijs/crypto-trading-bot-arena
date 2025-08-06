const { Strategy } = require('../core/Strategy');

/**
 * @class NebulaNapper
 * @description A sleepy, long-term bot that buys and holds. It only wakes up to sell if the price drops dramatically, protecting from huge losses. It's our 'set it and forget it' bot.
 */
class NebulaNapper extends Strategy {
    constructor(params = { stopLoss: 0.15 }) {
        super('Nebula Napper (Buy and Hold)', params);
        this.entryPrice = null;
    }

    analyze(candle) {
        this.addCandle(candle);

        if (!this.entryPrice) {
            this.entryPrice = candle.close;
            return 'BUY';
        }

        const stopLossPrice = this.entryPrice * (1 - this.params.stopLoss);
        this.indicators = { entryPrice: this.entryPrice, stopLossPrice };

        if (candle.close < stopLossPrice) {
            this.entryPrice = null; // Reset for next buy
            return 'SELL';
        }

        return 'HOLD';
    }
}

module.exports = { NebulaNapper };
