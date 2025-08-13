/**
 * Test Crypto Jaapie in a live simulation
 */

const Simulation = require('./core/Simulation');
const { CryptoJaapie } = require('./strategies/CryptoJaapie');
const { HODLStrategy } = require('./strategies/HODLStrategy');
const { MomentumMoonshot } = require('./strategies/MomentumMoonshot');

async function runTest() {
    console.log('🐕 Starting Crypto Jaapie Live Simulation on BTC/USDT\n');
    console.log('================================================\n');
    
    // Create simulation with Jaapie and comparison strategies
    const sim = new Simulation('test_jaapie_' + Date.now(), {
        exchange: 'binance',
        symbol: 'BTC/USDT',
        timeframe: '1m',
        startBalance: 10000,
        balanceMode: 'same'
    });
    
    // Add strategies
    await sim.addBot(new CryptoJaapie());
    await sim.addBot(new HODLStrategy());
    await sim.addBot(new MomentumMoonshot()); // Another active trader for comparison
    
    console.log('Starting simulation with:');
    console.log('- Crypto Jaapie (Dog memecoin enthusiast)');
    console.log('- HODL Baseline (Buy and hold)');
    console.log('- Momentum Moonshot (Active trader)\n');
    
    // Start simulation
    await sim.start();
    
    console.log('Simulation running... Monitoring for 2 minutes\n');
    console.log('Watching for Jaapie trades on BTC...\n');
    
    // Monitor for 2 minutes
    let checkCount = 0;
    const interval = setInterval(() => {
        checkCount++;
        const status = sim.getStatus();
        
        // Find Jaapie's bot
        const jaapieBot = status.bots.find(bot => bot.strategy === 'Crypto Jaapie');
        const hodlBot = status.bots.find(bot => bot.strategy === 'HODL Baseline');
        const momentumBot = status.bots.find(bot => bot.strategy === 'Momentum Moonshot');
        
        console.log(`\n[Check #${checkCount}] @ ${new Date().toLocaleTimeString()}`);
        console.log('Current BTC Price: $' + status.currentPrice?.toFixed(2) || 'Loading...');
        console.log('----------------------------------------');
        
        if (jaapieBot) {
            console.log(`🐕 Crypto Jaapie:`);
            console.log(`   Balance: $${jaapieBot.balance.toFixed(2)}`);
            console.log(`   Position: ${jaapieBot.position.toFixed(6)} BTC`);
            console.log(`   Trades: ${jaapieBot.trades}`);
            console.log(`   Status: ${jaapieBot.position > 0 ? '📈 IN POSITION' : '💰 CASH'}`);
            console.log(`   Return: ${jaapieBot.totalReturn.toFixed(2)}%`);
            
            // Check last trade
            if (jaapieBot.trades > 0 && status.recentTrades) {
                const jaapiesTrades = status.recentTrades.filter(t => t.strategy === 'Crypto Jaapie');
                if (jaapiesTrades.length > 0) {
                    const lastTrade = jaapiesTrades[jaapiesTrades.length - 1];
                    console.log(`   Last Trade: ${lastTrade.type} at $${lastTrade.price.toFixed(2)}`);
                }
            }
        }
        
        if (momentumBot) {
            console.log(`\n🎯 Momentum Moonshot (comparison):`);
            console.log(`   Trades: ${momentumBot.trades}`);
            console.log(`   Status: ${momentumBot.position > 0 ? '📈 IN POSITION' : '💰 CASH'}`);
            console.log(`   Return: ${momentumBot.totalReturn.toFixed(2)}%`);
        }
        
        if (hodlBot) {
            console.log(`\n📊 HODL Baseline:`);
            console.log(`   Return: ${hodlBot.totalReturn.toFixed(2)}%`);
        }
        
        // After 2 minutes, stop
        if (checkCount >= 12) {
            clearInterval(interval);
            sim.stop();
            
            console.log('\n\n================================================');
            console.log('SIMULATION COMPLETE');
            console.log('================================================\n');
            
            console.log('Final Results:');
            console.log('----------------------------------------');
            
            if (jaapieBot.trades === 0) {
                console.log('\n⚠️  Crypto Jaapie made NO TRADES!');
                console.log('\nPossible reasons:');
                console.log('1. BTC is too stable (Jaapie likes volatile memecoins)');
                console.log('2. No oversold conditions (RSI > 35)');
                console.log('3. Pack strength too low (< 60% for entry)');
                console.log('4. Waiting for better entry (cooldown period)');
                console.log('\nJaapie says: "BTC too boring! Where\'s the DOGE action? 🐕"');
            } else {
                console.log(`\n✅ Crypto Jaapie made ${jaapieBot.trades} trades!`);
                console.log(`Final return: ${jaapieBot.totalReturn.toFixed(2)}%`);
                console.log('\nJaapie says: "Even BTC can moon! 🚀"');
            }
            
            console.log('\n================================================');
            
            process.exit(0);
        }
    }, 10000); // Check every 10 seconds
    
}

// Run the test
runTest().catch(console.error);