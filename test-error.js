// Test to find which strategy is causing the error
const customStrategies = require('./strategies');

const testCandle = {
    timestamp: Date.now(),
    open: 45000,
    high: 45100,
    low: 44900,
    close: 45050,
    volume: 1000
};

console.log('Testing all strategies with a candle update...\n');

const strategies = [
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

for (const strategyName of strategies) {
    try {
        console.log(`Testing ${strategyName}...`);
        const StrategyClass = customStrategies[strategyName];
        const strategy = new StrategyClass();
        
        // Try to analyze a candle
        const signal = strategy.analyze(testCandle);
        console.log(`  ✓ ${strategyName} returned signal: ${signal}`);
    } catch (error) {
        console.error(`  ✗ ${strategyName} ERROR: ${error.message}`);
        console.error(`    Stack: ${error.stack.split('\n')[1]}`);
    }
}

console.log('\nDone testing strategies.');