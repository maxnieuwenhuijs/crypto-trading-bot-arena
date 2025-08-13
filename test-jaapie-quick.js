/**
 * Quick test to see if Crypto Jaapie trades immediately
 */

const Bot = require('./core/Bot');
const { CryptoJaapie } = require('./strategies/CryptoJaapie');

console.log('🐕 Testing Crypto Jaapie - Quick Trade Test\n');
console.log('============================================\n');

// Create Jaapie bot
const jaapie = new Bot('jaapie_test', new CryptoJaapie(), 10000, 'BTC/USDT', 'binance');

// Create realistic BTC candles (small movements)
const testCandles = [];
let basePrice = 100000;

// Generate 30 candles with small BTC-like movements
for (let i = 0; i < 30; i++) {
    const change = (Math.random() - 0.5) * 0.002; // 0.2% movement max
    basePrice = basePrice * (1 + change);
    
    testCandles.push({
        timestamp: Date.now() - (30 - i) * 60000,
        open: basePrice,
        high: basePrice * 1.001,
        low: basePrice * 0.999,
        close: basePrice,
        volume: 100 + Math.random() * 50
    });
}

// Warmup with first 20 candles
console.log('Warming up Jaapie...');
for (let i = 0; i < 20; i++) {
    jaapie.warmup(testCandles[i]);
}

// Mark warmup complete
jaapie.isWarmedUp = true;
if (jaapie.strategy.endWarmup) {
    jaapie.strategy.endWarmup();
}

console.log('Warmup complete. Starting trading...\n');

// Process next 10 candles and look for trades
let traded = false;
for (let i = 20; i < 30; i++) {
    const candle = testCandles[i];
    const prevBalance = jaapie.balance;
    const prevPosition = jaapie.position;
    
    jaapie.update(candle);
    
    if (jaapie.balance !== prevBalance || jaapie.position !== prevPosition) {
        traded = true;
        const lastTrade = jaapie.trades[jaapie.trades.length - 1];
        console.log(`✅ TRADE EXECUTED on candle ${i - 19}!`);
        console.log(`   Type: ${lastTrade.type}`);
        console.log(`   Price: $${lastTrade.price.toFixed(2)}`);
        console.log(`   Amount: ${lastTrade.amount.toFixed(6)} BTC`);
        console.log(`   Gas Fee: $${lastTrade.gasFee.toFixed(2)}`);
        
        // Show strategy indicators
        const strategy = jaapie.strategy;
        if (strategy.indicators) {
            console.log(`\n   Strategy Indicators:`);
            console.log(`   - RSI: ${strategy.indicators.rsi?.toFixed(1) || 'N/A'}`);
            console.log(`   - Momentum: ${(strategy.indicators.momentum || 0).toFixed(4)}`);
            console.log(`   - Pack Strength: ${(strategy.packStrength * 100).toFixed(1)}%`);
            console.log(`   - Mood: ${strategy.mood}`);
        }
        console.log('');
    }
}

if (!traded) {
    console.log('❌ NO TRADES EXECUTED in 10 candles after warmup!');
    console.log('\nStrategy state:');
    const strategy = jaapie.strategy;
    console.log(`- History length: ${strategy.history.length}`);
    console.log(`- Pack Strength: ${(strategy.packStrength * 100).toFixed(1)}%`);
    console.log(`- Last RSI: ${strategy.indicators?.rsi?.toFixed(1) || 'N/A'}`);
    console.log(`- Last Momentum: ${strategy.indicators?.momentum?.toFixed(4) || 'N/A'}`);
    console.log(`- Mood: ${strategy.mood}`);
    console.log(`- Cooldown period: ${strategy.params.cooldownPeriod}`);
    console.log(`- Buy momentum threshold: ${strategy.params.buyMomentumThreshold}`);
} else {
    console.log('============================================');
    console.log('✅ SUCCESS! Jaapie is trading on BTC!');
    console.log('============================================');
}

// Show final stats
const stats = jaapie.getStats();
console.log('\nFinal Stats:');
console.log(`- Total trades: ${stats.trades}`);
console.log(`- Balance: $${stats.balance.toFixed(2)}`);
console.log(`- Position: ${stats.position.toFixed(6)} BTC`);
console.log(`- Total return: ${stats.totalReturn.toFixed(2)}%`);