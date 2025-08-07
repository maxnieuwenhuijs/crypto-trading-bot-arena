const { Strategy } = require('../core/Strategy');

/**
 * @class HODLStrategy
 * @description Buy and hold strategy - buys immediately and never sells. Used as a baseline comparison.
 */
class HODLStrategy extends Strategy {
    constructor() {
        super('HODL Baseline', {});
        this.hasBought = false;
        this.isWarmup = true;
    }

    analyze(candle) {
        this.addCandle(candle);
        
        // Don't actually buy during warmup, just return HOLD
        if (this.isWarmup) {
            return 'HOLD';
        }
        
        // Buy immediately on first real candle after warmup
        if (!this.hasBought) {
            this.hasBought = true;
            return 'BUY';
        }
        
        // Never sell - this is HODL
        return 'HOLD';
    }
    
    // Called when warmup is complete
    endWarmup() {
        this.isWarmup = false;
    }
}

module.exports = { HODLStrategy };