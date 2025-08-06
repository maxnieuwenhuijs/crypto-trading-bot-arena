const { Strategy } = require('../core/Strategy');

/**
 * @class HODLStrategy
 * @description Buy and hold strategy - buys immediately and never sells. Used as a baseline comparison.
 */
class HODLStrategy extends Strategy {
    constructor() {
        super('HODL Baseline', {});
        this.hasBought = false;
    }

    analyze(candle) {
        this.addCandle(candle);
        
        // Buy immediately on first candle, then hold forever
        if (!this.hasBought) {
            this.hasBought = true;
            return 'BUY';
        }
        
        // Never sell - this is HODL
        return 'HOLD';
    }
}

module.exports = { HODLStrategy };