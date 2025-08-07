const { Strategy } = require('../core/Strategy');

/**
 * @class HODLStrategy
 * @description Buy and hold strategy - buys immediately and never sells. Used as a baseline comparison.
 */
class HODLStrategy extends Strategy {
    constructor() {
        super('HODL Baseline', {});
        this.hasBought = false;
        this.warmupComplete = false;
    }

    analyze(candle) {
        this.addCandle(candle);
        
        // Mark warmup as complete after minimum candles
        if (!this.warmupComplete && this.candles.length >= 20) {
            this.warmupComplete = true;
        }
        
        // Buy immediately after warmup, then hold forever
        if (!this.hasBought && this.warmupComplete) {
            this.hasBought = true;
            return 'BUY';
        }
        
        // Never sell - this is HODL
        return 'HOLD';
    }
}

module.exports = { HODLStrategy };