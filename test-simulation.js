const Simulation = require('./core/Simulation');
const customStrategies = require('./strategies');

async function test() {
    console.log('Creating simulation...');
    const sim = new Simulation('test_sim', {
        exchange: 'binance',
        symbol: 'BTC/USDT',
        timeframe: '1m',
        startBalance: 1000
    });
    
    console.log('Adding AnomalyHunter bot...');
    try {
        const strategy = new customStrategies.AnomalyHunter();
        await sim.addBot(strategy);
        console.log('Bot added successfully');
    } catch (error) {
        console.error('Error adding bot:', error.message);
        console.error('Stack:', error.stack);
    }
    
    console.log('Starting simulation...');
    try {
        await sim.start();
        console.log('Simulation started successfully');
    } catch (error) {
        console.error('Error starting simulation:', error.message);
        console.error('Stack:', error.stack);
    }
    
    setTimeout(() => {
        sim.stop();
        process.exit(0);
    }, 5000);
}

test().catch(console.error);