// Test to see where exactly the error occurs
const Simulation = require('./core/Simulation');
const customStrategies = require('./strategies');

// Mock the server.js exports to avoid port conflicts
const mockIo = {
    to: () => ({ emit: () => {} })
};
require.cache[require.resolve('./server')] = {
    exports: { io: mockIo, simulations: new Map() }
};

async function test() {
    console.log('Creating simulation...');
    const sim = new Simulation('test_sim', {
        exchange: 'binance',
        symbol: 'BTC/USDT',
        timeframe: '1m',
        startBalance: 1000
    });
    
    // Add all strategies
    const strategyTypes = [
        'AnomalyHunter',
        'AstroAroon',
        'BlackholeBalance',
        'CelestialCenturion',
        'CometCatcher',
        'CosmicCrossover',
        'GalacticGann',
        'GravityGuard',
        'InterstellarInvestor',
        'LunarLasso',
        'MomentumMoonshot',
        'NebulaNapper',
        'OracleOscillator',
        'OrbitOscillator',
        'PulsarPivot',
        'QuasarQuake',
        'SolarSail',
        'StarshipStoch',
        'SupernovaSurge',
        'VortexVoyager',
        'WarpDrive'
    ];
    
    for (const strategyType of strategyTypes) {
        const strategy = new customStrategies[strategyType]();
        await sim.addBot(strategy);
        console.log(`Added ${strategyType}`);
    }
    
    console.log('\nStarting simulation...');
    try {
        await sim.start();
        console.log('Simulation started successfully!');
    } catch (error) {
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
    }
    
    setTimeout(() => {
        sim.stop();
        process.exit(0);
    }, 2000);
}

test().catch(console.error);