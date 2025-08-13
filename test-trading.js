/**
 * Test script to verify trading functionality and gas fee calculations
 */

const Bot = require('./core/Bot');
const { MomentumMoonshot } = require('./strategies/MomentumMoonshot');
const { HODLStrategy } = require('./strategies/HODLStrategy');
const { CosmicCrossover } = require('./strategies/CosmicCrossover');

console.log('Testing Trading Bot System with Gas Fees\n');
console.log('==========================================\n');

// Create test bots with different strategies
const bots = [
    new Bot('test_bot_1', new MomentumMoonshot(), 10000, 'BTC/USDT', 'binance'),
    new Bot('test_bot_2', new HODLStrategy(), 10000, 'BTC/USDT', 'binance'),
    new Bot('test_bot_3', new CosmicCrossover(), 10000, 'BTC/USDT', 'coinbase')
];

// Simulate candle data
const testCandles = [
    { timestamp: Date.now() - 60000, open: 50000, high: 50100, low: 49900, close: 50050, volume: 100 },
    { timestamp: Date.now() - 50000, open: 50050, high: 50200, low: 50000, close: 50150, volume: 120 },
    { timestamp: Date.now() - 40000, open: 50150, high: 50300, low: 50100, close: 50250, volume: 110 },
    { timestamp: Date.now() - 30000, open: 50250, high: 50400, low: 50200, close: 50100, volume: 130 },
    { timestamp: Date.now() - 20000, open: 50100, high: 50150, low: 49900, close: 49950, volume: 140 },
    { timestamp: Date.now() - 10000, open: 49950, high: 50000, low: 49800, close: 49850, volume: 150 },
    { timestamp: Date.now(), open: 49850, high: 49900, low: 49700, close: 49750, volume: 160 }
];

// Warmup phase
console.log('Warming up bots with historical data...\n');
for (let i = 0; i < 20; i++) {
    const warmupCandle = {
        timestamp: Date.now() - (20 - i) * 60000,
        open: 50000 + Math.random() * 500,
        high: 50000 + Math.random() * 600,
        low: 49500 + Math.random() * 400,
        close: 49800 + Math.random() * 500,
        volume: 100 + Math.random() * 50
    };
    
    bots.forEach(bot => {
        bot.warmup(warmupCandle);
    });
}

// Mark warmup as complete
bots.forEach(bot => {
    bot.isWarmedUp = true;
    if (bot.strategy.endWarmup) {
        bot.strategy.endWarmup();
    }
});

console.log('Warmup complete. Starting trading simulation...\n');

// Process test candles
testCandles.forEach((candle, index) => {
    console.log(`\nCandle ${index + 1}: Close = $${candle.close}`);
    console.log('-----------------------------------');
    
    bots.forEach(bot => {
        const prevBalance = bot.balance;
        const prevPosition = bot.position;
        bot.update(candle);
        
        // Check if trade occurred
        if (bot.balance !== prevBalance || bot.position !== prevPosition) {
            const lastTrade = bot.trades[bot.trades.length - 1];
            if (lastTrade) {
                console.log(`${bot.id} (${bot.strategy.name}): ${lastTrade.type} at $${lastTrade.price.toFixed(2)}`);
                if (lastTrade.gasFee) {
                    console.log(`  Gas Fee: $${lastTrade.gasFee.toFixed(4)}`);
                }
                if (lastTrade.netProfit !== undefined) {
                    console.log(`  Net Profit: $${lastTrade.netProfit.toFixed(2)}`);
                }
            }
        }
    });
});

// Display final results
console.log('\n\n==========================================');
console.log('FINAL RESULTS');
console.log('==========================================\n');

bots.forEach(bot => {
    const stats = bot.getStats();
    console.log(`${bot.id} (${stats.strategy}):`);
    console.log(`  Initial Balance: $${stats.initialBalance.toFixed(2)}`);
    console.log(`  Current Value: $${stats.currentValue.toFixed(2)}`);
    console.log(`  Net Value (after fees): $${stats.netValue.toFixed(2)}`);
    console.log(`  Total Return: ${stats.totalReturn.toFixed(2)}%`);
    console.log(`  Net Return: ${stats.netReturn.toFixed(2)}%`);
    console.log(`  Total Gas Fees: $${stats.totalGasFees.toFixed(2)}`);
    console.log(`  Total Trades: ${stats.trades}`);
    console.log(`  Win Rate: ${stats.winRate.toFixed(1)}%`);
    console.log('');
});

// Test gas fee calculator directly
console.log('\n==========================================');
console.log('GAS FEE CALCULATOR TEST');
console.log('==========================================\n');

const GasFeeCalculator = require('./core/GasFeeCalculator');
const calculator = new GasFeeCalculator('binance');

const testAmounts = [100, 1000, 10000];
testAmounts.forEach(amount => {
    const fees = calculator.calculateTradingFee(amount, 'BUY', false);
    console.log(`Trade Amount: $${amount}`);
    console.log(`  Exchange Fee: $${fees.exchangeFee}`);
    console.log(`  Network Fee: $${fees.networkFee}`);
    console.log(`  Total Fee: $${fees.totalFee}`);
    console.log(`  Effective Rate: ${(fees.effectiveRate * 100).toFixed(3)}%`);
    console.log('');
});

// Test optimal trading recommendations
console.log('Optimal Trading Recommendations:');
const recommendations = calculator.getOptimalTradingParams(500);
recommendations.recommendations.forEach(rec => {
    console.log(`- ${rec.description}`);
});

console.log('\n==========================================');
console.log('Test Complete!');
console.log('==========================================');