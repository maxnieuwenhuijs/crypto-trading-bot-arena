/**
 * Check current gas fee prices across different exchanges and networks
 */

const GasFeeCalculator = require('./core/GasFeeCalculator');

console.log('Current Gas Fee Prices');
console.log('======================\n');

// Test different exchanges
const exchanges = ['binance', 'coinbase', 'kraken'];
const tradeAmounts = [100, 1000, 10000, 50000];

exchanges.forEach(exchange => {
    console.log(`\n${exchange.toUpperCase()} Exchange:`);
    console.log('------------------------');
    const calculator = new GasFeeCalculator(exchange);
    
    tradeAmounts.forEach(amount => {
        const fees = calculator.calculateTradingFee(amount, 'BUY', false);
        console.log(`\nTrade Amount: $${amount.toLocaleString()}`);
        console.log(`  Exchange Fee (0.1%): $${fees.exchangeFee.toFixed(2)}`);
        console.log(`  Network Gas Fee: $${fees.networkFee.toFixed(2)}`);
        console.log(`  Total Fee: $${fees.totalFee.toFixed(2)}`);
        console.log(`  Effective Rate: ${(fees.effectiveRate * 100).toFixed(3)}%`);
    });
});

// Check network-specific fees
console.log('\n\nNetwork-Specific Gas Fees:');
console.log('==========================');

const calculator = new GasFeeCalculator('binance');
const networks = ['ethereum', 'binanceSmartChain', 'polygon', 'arbitrum'];

networks.forEach(network => {
    const fees = calculator.calculateTradingFee(1000, 'BUY', false, network);
    console.log(`\n${network}:`);
    console.log(`  Base Network Fee: $${fees.networkFee.toFixed(2)}`);
    console.log(`  Total with Exchange Fee: $${fees.totalFee.toFixed(2)}`);
});

// Show current congestion multiplier
console.log('\n\nCurrent Network Congestion:');
console.log('===========================');
const congestion = calculator.getNetworkCongestion();
const hour = new Date().getHours();
console.log(`Current Hour (Local): ${hour}:00`);
console.log(`Congestion Multiplier: ${congestion.toFixed(2)}x`);

if (hour >= 9 && hour <= 17) {
    console.log('Status: Peak trading hours - Higher gas fees (1.5x-2.0x)');
} else if (hour >= 0 && hour <= 4) {
    console.log('Status: Off-peak hours - Lower gas fees (0.7x-1.0x)');
} else {
    console.log('Status: Normal hours - Moderate gas fees (1.0x-1.3x)');
}

// Calculate fees for a typical bot trade
console.log('\n\nTypical Bot Trade (95% of $10,000 balance):');
console.log('============================================');
const typicalAmount = 10000 * 0.95;
exchanges.forEach(exchange => {
    const calc = new GasFeeCalculator(exchange);
    const fees = calc.calculateTradingFee(typicalAmount, 'BUY', false);
    console.log(`${exchange}: $${fees.totalFee.toFixed(2)} (${(fees.effectiveRate * 100).toFixed(3)}%)`);
});