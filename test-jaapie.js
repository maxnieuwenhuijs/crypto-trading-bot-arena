/**
 * Test Crypto Jaapie strategy
 */

const Bot = require('./core/Bot');
const { CryptoJaapie } = require('./strategies/CryptoJaapie');
const { HODLStrategy } = require('./strategies/HODLStrategy');

console.log('🐕 Testing Crypto Jaapie - Dog Memecoin Enthusiast!\n');
console.log('================================================\n');

// Create test bots
const bots = [
    new Bot('jaapie_bot', new CryptoJaapie(), 10000, 'BTC/USDT', 'binance'),
    new Bot('hodl_bot', new HODLStrategy(), 10000, 'BTC/USDT', 'binance')
];

// Simulate memecoin-like volatile candle data
const testCandles = [];

// Generate volatile memecoin-style data
let basePrice = 50000;
for (let i = 0; i < 100; i++) {
    // Add volatility like memecoins
    const volatility = 0.02 + Math.random() * 0.03; // 2-5% volatility
    const trend = Math.sin(i / 10) * 0.1; // Cyclical trend
    const spike = Math.random() < 0.1 ? (Math.random() - 0.5) * 0.1 : 0; // 10% chance of 10% spike
    
    const change = (Math.random() - 0.5) * volatility + trend + spike;
    basePrice = basePrice * (1 + change);
    
    const high = basePrice * (1 + Math.random() * 0.01);
    const low = basePrice * (1 - Math.random() * 0.01);
    const volume = 100 + Math.random() * 200;
    
    // Occasional volume surges (memecoin pumps)
    const volumeSurge = Math.random() < 0.15 ? volume * 3 : volume;
    
    testCandles.push({
        timestamp: Date.now() - (100 - i) * 60000,
        open: basePrice,
        high: high,
        low: low,
        close: basePrice,
        volume: volumeSurge
    });
}

// Warmup phase
console.log('Warming up bots with historical data...\n');
const warmupCandles = testCandles.slice(0, 20);
warmupCandles.forEach(candle => {
    bots.forEach(bot => {
        bot.warmup(candle);
    });
});

// Mark warmup as complete
bots.forEach(bot => {
    bot.isWarmedUp = true;
    if (bot.strategy.endWarmup) {
        bot.strategy.endWarmup();
    }
});

console.log('Starting trading simulation...\n');

// Process remaining candles
const tradingCandles = testCandles.slice(20);
let tradeCount = 0;

tradingCandles.forEach((candle, index) => {
    bots.forEach(bot => {
        const prevBalance = bot.balance;
        const prevPosition = bot.position;
        bot.update(candle);
        
        // Check if Jaapie traded
        if (bot.id === 'jaapie_bot' && (bot.balance !== prevBalance || bot.position !== prevPosition)) {
            tradeCount++;
            const lastTrade = bot.trades[bot.trades.length - 1];
            if (lastTrade) {
                const jaapieBot = bot;
                console.log(`Trade #${tradeCount}: ${lastTrade.type} at $${lastTrade.price.toFixed(2)}`);
                
                // Show Jaapie's mood and pack strength
                if (jaapieBot.strategy.indicators) {
                    console.log(`  Mood: ${jaapieBot.strategy.mood || 'neutral'}`);
                    console.log(`  Pack Strength: ${(jaapieBot.strategy.packStrength * 100).toFixed(1)}%`);
                    console.log(`  RSI: ${jaapieBot.strategy.indicators.rsi?.toFixed(1) || 'N/A'}`);
                    console.log(`  Momentum: ${jaapieBot.strategy.indicators.momentum?.toFixed(2) || 'N/A'}%`);
                }
                
                if (lastTrade.gasFee) {
                    console.log(`  Gas Fee: $${lastTrade.gasFee.toFixed(4)}`);
                }
                if (lastTrade.netProfit !== undefined) {
                    console.log(`  Profit: $${lastTrade.netProfit.toFixed(2)}`);
                }
                console.log('');
            }
        }
    });
});

// Display final results
console.log('\n================================================');
console.log('FINAL RESULTS');
console.log('================================================\n');

bots.forEach(bot => {
    const stats = bot.getStats();
    console.log(`${bot.id === 'jaapie_bot' ? '🐕 Crypto Jaapie' : '📊 HODL Baseline'}:`);
    console.log(`  Initial: $${stats.initialBalance.toFixed(2)}`);
    console.log(`  Final Value: $${stats.currentValue.toFixed(2)}`);
    console.log(`  Net Value (after fees): $${stats.netValue.toFixed(2)}`);
    console.log(`  Total Return: ${stats.totalReturn.toFixed(2)}%`);
    console.log(`  Net Return: ${stats.netReturn.toFixed(2)}%`);
    console.log(`  Total Trades: ${stats.trades}`);
    console.log(`  Win Rate: ${stats.winRate.toFixed(1)}%`);
    console.log(`  Gas Fees: $${stats.totalGasFees.toFixed(2)}`);
    
    if (bot.id === 'jaapie_bot') {
        const jaapie = bot.strategy;
        console.log(`  Final Mood: ${jaapie.mood}`);
        console.log(`  Win Streak: ${jaapie.winStreak}`);
        console.log(`  Loss Streak: ${jaapie.lossStreak}`);
    }
    console.log('');
});

// Compare performance
const jaapieStats = bots[0].getStats();
const hodlStats = bots[1].getStats();

console.log('================================================');
console.log('PERFORMANCE COMPARISON');
console.log('================================================\n');

const outperformance = jaapieStats.totalReturn - hodlStats.totalReturn;
if (outperformance > 0) {
    console.log(`🎉 Jaapie BEAT HODL by ${outperformance.toFixed(2)}%!`);
    console.log('TO THE MOON! 🚀🌙');
} else if (outperformance < 0) {
    console.log(`😅 Jaapie underperformed HODL by ${Math.abs(outperformance).toFixed(2)}%`);
    console.log('Diamond paws next time! 💎🐾');
} else {
    console.log('📊 Jaapie matched HODL performance exactly!');
}

console.log('\n================================================');
console.log('Jaapie says: "HODL is for paper hands! 🐕🚀"');
console.log('================================================');