const strategies = require('./strategies');

console.log('Testing strategy imports...\n');

// Check what we're getting
console.log('strategies object keys:', Object.keys(strategies));
console.log('Type of strategies:', typeof strategies);
console.log('Type of strategies.AnomalyHunter:', typeof strategies.AnomalyHunter);

// Check if it's a constructor
console.log('\nIs AnomalyHunter a constructor?', typeof strategies.AnomalyHunter === 'function');

// Try to instantiate
try {
    const hunter = new strategies.AnomalyHunter();
    console.log('Successfully created AnomalyHunter:', hunter.name);
} catch (error) {
    console.error('Error creating AnomalyHunter:', error.message);
}

// Let's check the actual structure
console.log('\nActual AnomalyHunter value:', strategies.AnomalyHunter);

// Check if there's double wrapping
if (strategies.AnomalyHunter && strategies.AnomalyHunter.AnomalyHunter) {
    console.log('\nWARNING: Double wrapped! strategies.AnomalyHunter.AnomalyHunter exists');
    console.log('Type of strategies.AnomalyHunter.AnomalyHunter:', typeof strategies.AnomalyHunter.AnomalyHunter);
}