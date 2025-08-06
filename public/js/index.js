document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('simulation-form');
    const simulationsList = document.getElementById('simulations-list');
    const selectAllBtn = document.getElementById('select-all-btn');
    const deselectAllBtn = document.getElementById('deselect-all-btn');

    // Select All button functionality
    selectAllBtn.addEventListener('click', () => {
        const checkboxes = document.querySelectorAll('input[name="strategies"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
        });
    });

    // Deselect All button functionality
    deselectAllBtn.addEventListener('click', () => {
        const checkboxes = document.querySelectorAll('input[name="strategies"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const strategies = Array.from(formData.getAll('strategies'));
        
        if (strategies.length === 0) {
            alert('Please select at least one trading strategy');
            return;
        }

        const config = {
            exchange: formData.get('exchange'),
            symbol: formData.get('symbol'),
            timeframe: formData.get('timeframe'),
            startBalance: parseInt(formData.get('balance')),
            strategies: strategies
        };

        try {
            const response = await fetch('/api/simulations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(config)
            });

            const data = await response.json();
            
            if (data.success) {
                window.location.href = `/dashboard/${data.simulationId}`;
            } else {
                // Show detailed error message
                const errorMsg = data.error.includes('Failed to load market data') 
                    ? 'Unable to fetch real market data from the exchange.\n\n' +
                      'Possible reasons:\n' +
                      '• Exchange API is temporarily down\n' +
                      '• Invalid trading pair selected\n' +
                      '• Network connectivity issues\n\n' +
                      'Please try again in a few moments or select a different exchange/pair.'
                    : 'Error starting simulation: ' + data.error;
                alert(errorMsg);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to start simulation');
        }
    });

    async function loadActiveSimulations() {
        try {
            const response = await fetch('/api/simulations');
            const data = await response.json();
            
            if (data.simulations && data.simulations.length > 0) {
                simulationsList.innerHTML = data.simulations.map(sim => `
                    <div class="simulation-card">
                        <h4>${sim.config.symbol} - ${sim.config.exchange}</h4>
                        <div class="sim-stats">
                            <span>Bots: ${sim.activeBots}</span>
                            <span>Return: ${sim.totalReturn.toFixed(2)}%</span>
                        </div>
                        <a href="/dashboard/${sim.id}" class="btn-view">View Dashboard</a>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading simulations:', error);
        }
    }

    loadActiveSimulations();
    setInterval(loadActiveSimulations, 5000);
});