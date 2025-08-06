const { Strategy } = require('../core/Strategy');

/**
 * @class BlackholeBalance
 * @description This bot looks at volume. If a price move is backed by a lot of trading volume, it's considered significant. It buys when there's a surge in volume on an up-move.
 */
class BlackholeBalance extends Strategy {
    constructor(params = { period: 20, volumeFactor: 2 }) {
        super('Blackhole Balance (On-Balance Volume)', params);
        this.obv = 0;
    }

    analyze(candle) {
        this.addCandle(candle);
        if (this.history.length < 2) {
            return 'HOLD';
        }

        this.calculateOBV();
        const volumeMA = this.calculateVolumeMA();
        this.indicators = { obv: this.obv, volumeMA };

        if (candle.volume > volumeMA * this.params.volumeFactor && candle.close > this.history[this.history.length - 2].close) {
            return 'BUY';
        }

        return 'HOLD';
    }

    calculateOBV() {
        const last = this.history[this.history.length - 1];
        const prev = this.history[this.history.length - 2];

        if (last.close > prev.close) {
            this.obv += last.volume;
        } else if (last.close < prev.close) {
            this.obv -= last.volume;
        }
    }

    calculateVolumeMA() {
        const volumes = this.history.slice(-this.params.period).map(c => c.volume);
        return volumes.reduce((a, b) => a + b, 0) / volumes.length;
    }
}

module.exports = { BlackholeBalance };
