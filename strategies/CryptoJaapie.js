const { Strategy } = require('../core/Strategy');

/**
 * @class CryptoJaapie
 * @description Jaapie loves dog memecoins and high returns! He takes calculated risks but stays emotionally stable. 
 * Combines momentum chasing with disciplined risk management - like buying DOGE dips but with stop-losses.
 * Uses a "pack mentality" approach: follows strong trends but knows when to leave the pack.
 */
class CryptoJaapie extends Strategy {
    constructor(params = {}) {
        super('Crypto Jaapie', {
            // Risk parameters - likes risk but not reckless
            riskTolerance: params.riskTolerance || 0.15, // 15% risk per trade
            profitTarget: params.profitTarget || 0.25, // 25% profit target (moon or bust!)
            stopLoss: params.stopLoss || 0.08, // 8% stop loss (emotional stability)
            
            // Technical indicators for memecoin momentum
            momentumPeriod: params.momentumPeriod || 5, // Short-term momentum (memecoins move fast)
            volumePeriod: params.volumePeriod || 10, // Volume surge detection
            rsiPeriod: params.rsiPeriod || 14, // RSI for oversold/overbought
            
            // "Pack mentality" thresholds
            buyMomentumThreshold: params.buyMomentumThreshold || 0.03, // 3% positive momentum
            volumeSurgeMultiplier: params.volumeSurgeMultiplier || 1.5, // 50% above average volume
            rsiOversold: params.rsiOversold || 35, // Buy when RSI < 35 (dip buying)
            rsiOverbought: params.rsiOverbought || 75, // Consider selling at RSI > 75
            
            // Emotional stability parameters
            cooldownPeriod: params.cooldownPeriod || 20, // Wait 20 candles between trades
            maxDrawdownBeforePanic: params.maxDrawdownBeforePanic || 0.20 // 20% max drawdown
        });
        
        // Jaapie's trading state
        this.inPosition = false;
        this.entryPrice = 0;
        this.lastTradeCandle = 0;
        this.currentDrawdown = 0;
        this.peakValue = 0;
        
        // Track "dog pack" momentum
        this.volumeHistory = [];
        this.momentumScore = 0;
        this.packStrength = 0; // How strong is the memecoin rally
        
        // Jaapie's mood (affects risk taking)
        this.mood = 'neutral'; // 'euphoric', 'neutral', 'cautious'
        this.winStreak = 0;
        this.lossStreak = 0;
    }
    
    analyze(candle) {
        this.addCandle(candle);
        
        // Need enough data for indicators
        if (this.history.length < Math.max(this.params.rsiPeriod, this.params.volumePeriod)) {
            return 'HOLD';
        }
        
        // Update volume history
        this.updateVolumeHistory(candle);
        
        // Calculate all indicators
        const rsi = this.calculateRSI();
        const momentum = this.calculateMomentum();
        const volumeSurge = this.detectVolumeSurge();
        const priceAction = this.analyzePriceAction();
        
        // Update pack strength (memecoin rally indicator)
        this.updatePackStrength(momentum, volumeSurge, rsi);
        
        // Update Jaapie's mood based on recent performance
        this.updateMood();
        
        // Store indicators for dashboard
        this.indicators = {
            rsi,
            momentum: momentum * 100,
            volumeSurge,
            packStrength: this.packStrength,
            mood: this.mood
        };
        
        // Check cooldown period (emotional stability)
        if (this.history.length - this.lastTradeCandle < this.params.cooldownPeriod) {
            return 'HOLD';
        }
        
        // Trading logic based on position
        if (!this.inPosition) {
            return this.lookForEntry(rsi, momentum, volumeSurge, priceAction);
        } else {
            return this.managePosition(candle, rsi, momentum);
        }
    }
    
    lookForEntry(rsi, momentum, volumeSurge, priceAction) {
        // Jaapie's buying conditions (loves the dips on dog coins!)
        
        // Condition 1: "DOGE dip" - Oversold with volume surge (panic sellers = opportunity)
        if (rsi < this.params.rsiOversold && volumeSurge) {
            this.inPosition = true;
            this.entryPrice = this.history[this.history.length - 1].close;
            this.lastTradeCandle = this.history.length;
            return 'BUY';
        }
        
        // Condition 2: "Pack run" - Strong momentum with high pack strength
        if (momentum > this.params.buyMomentumThreshold && this.packStrength > 0.6) {
            // More aggressive when euphoric, more cautious when... cautious
            const moodMultiplier = this.mood === 'euphoric' ? 0.8 : 
                                   this.mood === 'cautious' ? 1.2 : 1.0;
            
            if (momentum > this.params.buyMomentumThreshold * moodMultiplier) {
                this.inPosition = true;
                this.entryPrice = this.history[this.history.length - 1].close;
                this.lastTradeCandle = this.history.length;
                return 'BUY';
            }
        }
        
        // Condition 3: "Diamond paws" - Strong reversal after deep dip
        if (priceAction.reversal && rsi < 45 && momentum > 0) {
            this.inPosition = true;
            this.entryPrice = this.history[this.history.length - 1].close;
            this.lastTradeCandle = this.history.length;
            return 'BUY';
        }
        
        return 'HOLD';
    }
    
    managePosition(candle, rsi, momentum) {
        const currentPrice = candle.close;
        const profitPercent = (currentPrice - this.entryPrice) / this.entryPrice;
        
        // Update peak for drawdown calculation
        if (currentPrice > this.peakValue) {
            this.peakValue = currentPrice;
        }
        this.currentDrawdown = (this.peakValue - currentPrice) / this.peakValue;
        
        // Exit conditions
        
        // 1. Stop loss (emotional stability kicks in)
        if (profitPercent < -this.params.stopLoss) {
            this.exitPosition('stoploss');
            return 'SELL';
        }
        
        // 2. Profit target reached (to the moon!)
        if (profitPercent > this.params.profitTarget) {
            this.exitPosition('profit');
            return 'SELL';
        }
        
        // 3. Pack is weakening (memecoin rally ending)
        if (this.packStrength < 0.3 && profitPercent > 0.05) {
            this.exitPosition('packweak');
            return 'SELL';
        }
        
        // 4. RSI overbought with negative momentum (top is in)
        if (rsi > this.params.rsiOverbought && momentum < 0) {
            this.exitPosition('overbought');
            return 'SELL';
        }
        
        // 5. Panic mode (max drawdown reached)
        if (this.currentDrawdown > this.params.maxDrawdownBeforePanic) {
            this.exitPosition('panic');
            return 'SELL';
        }
        
        return 'HOLD';
    }
    
    exitPosition(reason) {
        const profit = (this.history[this.history.length - 1].close - this.entryPrice) / this.entryPrice;
        
        // Update win/loss streaks
        if (profit > 0) {
            this.winStreak++;
            this.lossStreak = 0;
        } else {
            this.lossStreak++;
            this.winStreak = 0;
        }
        
        // Reset position
        this.inPosition = false;
        this.entryPrice = 0;
        this.lastTradeCandle = this.history.length;
        this.currentDrawdown = 0;
        this.peakValue = 0;
    }
    
    updatePackStrength(momentum, volumeSurge, rsi) {
        // Calculate how strong the "memecoin pack" is running
        let strength = 0;
        
        // Momentum component (30%)
        if (momentum > 0) {
            strength += Math.min(momentum / 0.1, 1) * 0.3;
        }
        
        // Volume component (30%)
        if (volumeSurge) {
            strength += 0.3;
        }
        
        // RSI component (20%)
        if (rsi > 50 && rsi < 70) {
            strength += 0.2;
        } else if (rsi >= 70) {
            strength += 0.1; // Overbought reduces strength
        }
        
        // Trend component (20%)
        const recentTrend = this.calculateRecentTrend();
        if (recentTrend > 0) {
            strength += Math.min(recentTrend / 0.05, 1) * 0.2;
        }
        
        // Smooth the pack strength
        this.packStrength = this.packStrength * 0.7 + strength * 0.3;
    }
    
    updateMood() {
        // Jaapie's mood affects his risk tolerance
        if (this.winStreak >= 3) {
            this.mood = 'euphoric'; // More aggressive
        } else if (this.lossStreak >= 2) {
            this.mood = 'cautious'; // More conservative
        } else {
            this.mood = 'neutral';
        }
    }
    
    calculateRSI() {
        const period = this.params.rsiPeriod;
        const prices = this.history.slice(-period - 1).map(c => c.close);
        
        let gains = 0;
        let losses = 0;
        
        for (let i = 1; i < prices.length; i++) {
            const change = prices[i] - prices[i - 1];
            if (change > 0) {
                gains += change;
            } else {
                losses += Math.abs(change);
            }
        }
        
        const avgGain = gains / period;
        const avgLoss = losses / period;
        
        if (avgLoss === 0) return 100;
        
        const rs = avgGain / avgLoss;
        const rsi = 100 - (100 / (1 + rs));
        
        return rsi;
    }
    
    calculateMomentum() {
        const period = this.params.momentumPeriod;
        const currentPrice = this.history[this.history.length - 1].close;
        const pastPrice = this.history[this.history.length - period].close;
        
        return (currentPrice - pastPrice) / pastPrice;
    }
    
    detectVolumeSurge() {
        if (this.volumeHistory.length < this.params.volumePeriod) {
            return false;
        }
        
        const currentVolume = this.history[this.history.length - 1].volume;
        const avgVolume = this.volumeHistory.reduce((a, b) => a + b, 0) / this.volumeHistory.length;
        
        return currentVolume > avgVolume * this.params.volumeSurgeMultiplier;
    }
    
    updateVolumeHistory(candle) {
        this.volumeHistory.push(candle.volume);
        if (this.volumeHistory.length > this.params.volumePeriod) {
            this.volumeHistory.shift();
        }
    }
    
    analyzePriceAction() {
        if (this.history.length < 5) {
            return { reversal: false, trend: 'neutral' };
        }
        
        const recent = this.history.slice(-5);
        const lowest = Math.min(...recent.slice(0, 3).map(c => c.low));
        const currentClose = recent[recent.length - 1].close;
        const previousClose = recent[recent.length - 2].close;
        
        // Check for reversal pattern (V-shape recovery)
        const reversal = currentClose > previousClose && 
                        previousClose < lowest * 1.02 &&
                        currentClose > lowest * 1.03;
        
        // Determine trend
        const trend = currentClose > recent[0].close ? 'up' : 'down';
        
        return { reversal, trend };
    }
    
    calculateRecentTrend() {
        if (this.history.length < 10) return 0;
        
        const recent = this.history.slice(-10);
        const startPrice = recent[0].close;
        const endPrice = recent[recent.length - 1].close;
        
        return (endPrice - startPrice) / startPrice;
    }
}

module.exports = { CryptoJaapie };