const { Strategy } = require('../core/Strategy');

/**
 * @class VortexVoyager
 * @description Identifies the start of new trends. It has two lines, one for positive trend and one for negative. When the positive line crosses the negative, it's time to buy.
 */
class VortexVoyager extends Strategy {
    constructor(params = { period: 14 }) {
        super('Vortex Voyager', params);
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length <= this.params.period) {
            return 'HOLD';
        }

        const { vip, vim } = this.calculateVortex();
        this.indicators = { vip, vim };

        if (vip > vim) {
            return 'BUY';
        } else if (vim > vip) {
            return 'SELL';
        }

        return 'HOLD';
    }

    calculateVortex() {
        const period = this.params.period;
        const current = this.history[this.history.length - 1];
        const prev = this.history[this.history.length - 2];

        let tr = Math.max(current.high - current.low, Math.abs(current.high - prev.close), Math.abs(current.low - prev.close));
        let vmPlus = Math.abs(current.high - prev.low);
        let vmMinus = Math.abs(current.low - prev.high);

        let trSum = tr;
        let vmPlusSum = vmPlus;
        let vmMinusSum = vmMinus;

        for (let i = 2; i <= period && i < this.history.length; i++) {
            const curr = this.history[this.history.length - i];
            const prev = this.history[this.history.length - i - 1];
            if (!curr || !prev) break;
            trSum += Math.max(curr.high - curr.low, Math.abs(curr.high - prev.close), Math.abs(curr.low - prev.close));
            vmPlusSum += Math.abs(curr.high - prev.low);
            vmMinusSum += Math.abs(curr.low - prev.high);
        }

        const vip = vmPlusSum / trSum;
        const vim = vmMinusSum / trSum;

        return { vip, vim };
    }
}

module.exports = { VortexVoyager };
