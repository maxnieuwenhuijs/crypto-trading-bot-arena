const strategyDescriptions = {
    'MA Crossover': 'Uses moving average crossovers (SMA 20/50) to identify trend changes. Buys when short MA crosses above long MA.',
    
    'RSI': 'Relative Strength Index strategy. Buys when RSI < 30 (oversold), sells when RSI > 70 (overbought).',
    
    'Bollinger Bands': 'Trades based on price deviation from moving average. Buys at lower band, sells at upper band.',
    
    'HODL Baseline': '📊 Baseline comparison strategy. Buys once and holds forever. Used to measure other strategies performance.',
    
    'Anomaly Hunter (Std Dev)': '🔍 Detects unusual price movements using standard deviation. Trades on significant anomalies (2.5+ std dev).',
    
    'Astro Aroon': '🌟 Uses Aroon indicator to identify trend strength and changes. Period: 25 candles.',
    
    'Blackhole Balance (On-Balance Volume)': '⚫ Combines OBV with price action to detect accumulation/distribution phases.',
    
    'Celestial Centurion (Trailing Stop)': '🛡️ Uses trailing stop-loss (2%) to protect profits while following trends.',
    
    'Comet Catcher (Breakout)': '☄️ Catches fast-moving breakouts. Buys on 20-period high breaks, sells on low breaks.',
    
    'Cosmic Crossover (MACD)': '🌌 MACD-based strategy. Trades on MACD line crossing signal line.',
    
    'Galactic Gann': '🌐 Based on Gann theory. Uses 45-degree angle lines and time/price squares.',
    
    'Gravity Guard (Triple MA)': '🌍 Triple moving average (10/20/30) for strong trend confirmation.',
    
    'Interstellar Investor (Long-Term MA)': '🚀 Long-term strategy using 100-period MA for major trends only.',
    
    'Lunar Lasso (Mean Reversion)': '🌙 Mean reversion strategy. Trades when price deviates 2% from 20-period mean.',
    
    'Momentum Moonshot': '🎯 Pure momentum strategy. Buys strong upward momentum (3-period).',
    
    'Nebula Napper (Buy and Hold)': '😴 Lazy strategy. Buys if no position, then holds for random long periods.',
    
    'Oracle Oscillator (Awesome Oscillator)': '🔮 Bill Williams Awesome Oscillator. Trades on momentum shifts.',
    
    'Orbit Oscillator (Price Oscillator)': '🪐 Price oscillator between two EMAs (12/26) for momentum signals.',
    
    'Pulsar Pivot': '⚡ Pivot point strategy. Uses support/resistance levels from previous period.',
    
    'Quasar Quake (ATR)': '💫 Uses Average True Range to detect volatility. Trades on volatility spikes.',
    
    'Solar Sail (Ichimoku)': '☀️ Ichimoku Cloud strategy. Complex trend-following with multiple components.',
    
    'StarshipStoch (Full Stochastic)': '🛸 Full stochastic oscillator (14,3,3). Trades on K/D line crossovers.',
    
    'Supernova Surge (Stochastic)': '💥 Fast stochastic (5,3,3) for quick overbought/oversold signals.',
    
    'Vortex Voyager': '🌀 Vortex Indicator strategy. Measures positive/negative trend movement.',
    
    'Warp Drive (ROC)': '⚡ Rate of Change momentum. Trades on acceleration/deceleration.',
    
    '🦍 Gorilla with Darts': `🎯 ULTRA HIGH-RISK/REWARD! Aggressive trader with:
    • 95% position sizing (very greedy!)
    • Ultra-short MAs (3/7 period)
    • 15% chance for random YOLO trades
    • Panic sells on 2% drops
    • Emotional trading based on wins/losses
    • Minimum 1 minute between trades
    • Loves round numbers ($1000, $10000)
    ⚠️ WARNING: Can make you rich or broke quickly!`,
    
    'Crypto Jaapie': `🐕 Dog memecoin enthusiast! Risk-taker with emotional stability:
    • Loves buying DOGE-style dips (RSI < 35)
    • 25% profit targets (to the moon!)
    • 8% stop-loss (disciplined risk management)
    • "Pack mentality" momentum trading
    • Volume surge detection for memecoin rallies
    • Mood-based trading (euphoric/neutral/cautious)
    • 20-candle cooldown between trades
    🚀 Perfect for volatile memecoin markets!`
};

module.exports = { strategyDescriptions };