const axios = require('axios');

async function checkBalances() {
    try {
        const response = await axios.get('http://localhost:6969/api/simulations');
        const simulations = response.data.simulations;
        
        console.log('\n=== BOT BALANCE CHECK ===\n');
        
        simulations.forEach(sim => {
            console.log(`Simulation: ${sim.id}`);
            console.log(`Config Balance: $${sim.config.startBalance}`);
            console.log(`Total Bots: ${sim.bots.length}`);
            console.log('\nBot Details:');
            
            sim.bots.forEach(bot => {
                console.log(`  ${bot.id} (${bot.strategy}):`);
                console.log(`    Initial Balance: $${sim.config.startBalance}`);
                console.log(`    Current Value: $${bot.currentValue.toFixed(2)}`);
                console.log(`    Return: ${bot.totalReturn.toFixed(2)}%`);
                console.log(`    Trades: ${bot.trades}`);
            });
            
            console.log(`\nSimulation Total:`);
            console.log(`  Expected Initial: $${sim.bots.length * sim.config.startBalance}`);
            console.log(`  Current Total: $${sim.totalValue.toFixed(2)}`);
            console.log(`  Total Return: ${sim.totalReturn.toFixed(2)}%`);
            console.log('\n' + '='.repeat(40) + '\n');
        });
    } catch (error) {
        console.error('Error:', error.message);
    }
}

checkBalances();