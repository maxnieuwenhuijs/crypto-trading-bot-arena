// Strategy data with descriptions and risk levels
const strategies = [
    { id: 'ma-crossover', name: 'MA Crossover', icon: '📊', description: 'Uses moving average crossovers to identify trends', risk: 'low' },
    { id: 'rsi', name: 'RSI Strategy', icon: '📈', description: 'Trades based on overbought/oversold RSI levels', risk: 'low' },
    { id: 'bollinger', name: 'Bollinger Bands', icon: '📉', description: 'Uses price deviation from moving average', risk: 'medium' },
    { id: 'anomaly-hunter', name: 'Anomaly Hunter', icon: '🔍', description: 'Detects and trades on price anomalies', risk: 'medium' },
    { id: 'astro-aroon', name: 'Astro Aroon', icon: '🌟', description: 'Aroon indicator-based trend follower', risk: 'medium' },
    { id: 'blackhole-balance', name: 'Blackhole Balance', icon: '⚫', description: 'Balances multiple indicators for stability', risk: 'low' },
    { id: 'celestial-centurion', name: 'Celestial Centurion', icon: '🛡️', description: 'Century-tested trading patterns', risk: 'low' },
    { id: 'comet-catcher', name: 'Comet Catcher', icon: '☄️', description: 'Catches fast-moving price comets', risk: 'high' },
    { id: 'cosmic-crossover', name: 'Cosmic Crossover', icon: '🌌', description: 'Advanced multi-timeframe crossover', risk: 'medium' },
    { id: 'galactic-gann', name: 'Galactic Gann', icon: '🌐', description: 'Gann theory-based predictions', risk: 'medium' },
    { id: 'gravity-guard', name: 'Gravity Guard', icon: '🌍', description: 'Guards against market gravity', risk: 'low' },
    { id: 'interstellar-investor', name: 'Interstellar Investor', icon: '🚀', description: 'Long-term investment strategy', risk: 'low' },
    { id: 'lunar-lasso', name: 'Lunar Lasso', icon: '🌙', description: 'Captures moon-bound movements', risk: 'medium' },
    { id: 'momentum-moonshot', name: 'Momentum Moonshot', icon: '🎯', description: 'Rides momentum to the moon', risk: 'high' },
    { id: 'nebula-napper', name: 'Nebula Napper', icon: '😴', description: 'Sleeps through volatility, wakes for trends', risk: 'low' },
    { id: 'oracle-oscillator', name: 'Oracle Oscillator', icon: '🔮', description: 'Oscillator-based oracle predictions', risk: 'medium' },
    { id: 'orbit-oscillator', name: 'Orbit Oscillator', icon: '🪐', description: 'Orbits around optimal entry points', risk: 'medium' },
    { id: 'pulsar-pivot', name: 'Pulsar Pivot', icon: '⚡', description: 'Pivots on pulsar-like patterns', risk: 'medium' },
    { id: 'quasar-quake', name: 'Quasar Quake', icon: '💫', description: 'Trades on market quakes', risk: 'high' },
    { id: 'solar-sail', name: 'Solar Sail', icon: '☀️', description: 'Sails with market solar winds', risk: 'medium' },
    { id: 'starship-stoch', name: 'Starship Stoch', icon: '🛸', description: 'Stochastic starship navigation', risk: 'medium' },
    { id: 'supernova-surge', name: 'Supernova Surge', icon: '💥', description: 'Surges with supernova explosions', risk: 'high' },
    { id: 'vortex-voyager', name: 'Vortex Voyager', icon: '🌀', description: 'Navigates market vortexes', risk: 'medium' },
    { id: 'warp-drive', name: 'Warp Drive', icon: '⚡', description: 'Warps through market inefficiencies', risk: 'high' },
    { id: 'gorilla-darts', name: 'Gorilla with Darts', icon: '🦍', description: 'High-risk aggressive trader - YOLO mode!', risk: 'extreme', special: true },
    { id: 'crypto-jaapie', name: 'Crypto Jaapie', icon: '🐕', description: 'Dog memecoin enthusiast - loves DOGE dips!', risk: 'high', special: true }
];

// Recommended strategies
const recommendedStrategies = ['ma-crossover', 'rsi', 'bollinger', 'gravity-guard', 'interstellar-investor'];

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    renderStrategies();
    setupEventListeners();
    updateStats();
    fetchSimulations();
    startUptimeCounter();
});

// Render strategy cards
function renderStrategies() {
    const grid = document.getElementById('strategy-grid');
    
    strategies.forEach(strategy => {
        const card = document.createElement('div');
        card.className = 'strategy-card p-4';
        if (strategy.special) {
            card.classList.add('ring-2', 'ring-red-500');
        }
        card.dataset.strategy = strategy.id;
        card.dataset.risk = strategy.risk;
        
        // Risk badge color
        const riskColors = {
            low: 'badge-success',
            medium: 'badge-warning',
            high: 'badge-destructive',
            extreme: 'bg-red-600 text-white'
        };
        
        card.innerHTML = `
            <div class="flex items-start justify-between mb-3">
                <div class="flex items-center gap-2">
                    <span class="text-2xl">${strategy.icon}</span>
                    <div>
                        <h4 class="font-semibold">${strategy.name}</h4>
                        <span class="badge ${riskColors[strategy.risk]} text-xs mt-1">
                            ${strategy.risk.toUpperCase()} RISK
                        </span>
                    </div>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" name="strategies" value="${strategy.id}">
                    <span class="toggle-slider"></span>
                </label>
            </div>
            <p class="text-sm text-muted-foreground">${strategy.description}</p>
        `;
        
        grid.appendChild(card);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Strategy selection
    document.querySelectorAll('input[name="strategies"]').forEach(checkbox => {
        checkbox.addEventListener('change', updateSelectedCount);
    });
    
    // Select all button
    document.getElementById('select-all-btn').addEventListener('click', () => {
        document.querySelectorAll('input[name="strategies"]').forEach(checkbox => {
            checkbox.checked = true;
            checkbox.closest('.strategy-card').classList.add('selected');
        });
        updateSelectedCount();
    });
    
    // Deselect all button
    document.getElementById('deselect-all-btn').addEventListener('click', () => {
        document.querySelectorAll('input[name="strategies"]').forEach(checkbox => {
            checkbox.checked = false;
            checkbox.closest('.strategy-card').classList.remove('selected');
        });
        updateSelectedCount();
    });
    
    // Select recommended button
    document.getElementById('select-recommended-btn').addEventListener('click', () => {
        document.querySelectorAll('input[name="strategies"]').forEach(checkbox => {
            checkbox.checked = recommendedStrategies.includes(checkbox.value);
            if (checkbox.checked) {
                checkbox.closest('.strategy-card').classList.add('selected');
            } else {
                checkbox.closest('.strategy-card').classList.remove('selected');
            }
        });
        updateSelectedCount();
    });
    
    // Search functionality
    document.getElementById('strategy-search').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        document.querySelectorAll('.strategy-card').forEach(card => {
            const name = card.querySelector('h4').textContent.toLowerCase();
            const description = card.querySelector('p').textContent.toLowerCase();
            if (name.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    });
    
    // Strategy card click to toggle
    document.querySelectorAll('.strategy-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.type !== 'checkbox') {
                const checkbox = card.querySelector('input[type="checkbox"]');
                checkbox.checked = !checkbox.checked;
                card.classList.toggle('selected');
                updateSelectedCount();
            }
        });
    });
    
    
    // Form submission
    document.getElementById('simulation-form').addEventListener('submit', handleSubmit);
    
    // Refresh simulations
    document.getElementById('refresh-simulations').addEventListener('click', fetchSimulations);
}

// Update selected count
function updateSelectedCount() {
    const count = document.querySelectorAll('input[name="strategies"]:checked').length;
    document.getElementById('selected-count').textContent = `${count} selected`;
}


// Handle form submission
async function handleSubmit(e) {
    e.preventDefault();
    
    const selectedStrategies = Array.from(document.querySelectorAll('input[name="strategies"]:checked'))
        .map(checkbox => checkbox.value);
    
    if (selectedStrategies.length === 0) {
        alert('Please select at least one strategy');
        return;
    }
    
    const formData = {
        exchange: document.getElementById('exchange').value,
        symbol: document.getElementById('symbol').value,
        timeframe: document.getElementById('timeframe').value,
        startBalance: parseFloat(document.getElementById('balance').value),
        strategies: selectedStrategies,
        balanceMode: document.querySelector('input[name="balanceMode"]:checked').value,
        strikeSystem: document.querySelector('input[name="strikeSystem"]:checked').value === 'enabled'
    };
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading-spinner mx-auto"></div>';
    submitBtn.disabled = true;
    
    try {
        const response = await fetch('/api/simulations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            window.location.href = `/dashboard/${data.simulationId}`;
        } else {
            alert('Error starting simulation: ' + data.error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to start simulation');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Fetch active simulations
async function fetchSimulations() {
    try {
        const response = await fetch('/api/simulations');
        const data = await response.json();
        
        const list = document.getElementById('simulations-list');
        
        if (data.simulations.length === 0) {
            list.innerHTML = `
                <div class="col-span-full text-center py-8 text-muted-foreground">
                    <svg class="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                    </svg>
                    <p>No active simulations</p>
                </div>
            `;
        } else {
            list.innerHTML = data.simulations.map(sim => `
                <div class="card p-4 hover:shadow-lg transition-all cursor-pointer" onclick="window.location.href='/dashboard/${sim.id}'">
                    <div class="flex items-center justify-between mb-3">
                        <span class="badge ${sim.isRunning ? 'badge-success' : 'badge-secondary'}">
                            ${sim.isRunning ? 'Running' : 'Stopped'}
                        </span>
                        <span class="text-xs text-muted-foreground">${new Date(sim.startTime).toLocaleString()}</span>
                    </div>
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-sm text-muted-foreground">Bots</span>
                            <span class="text-sm font-semibold">${sim.activeBots}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-sm text-muted-foreground">Total Value</span>
                            <span class="text-sm font-semibold">$${sim.totalValue.toFixed(2)}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-sm text-muted-foreground">Return</span>
                            <span class="text-sm font-semibold ${sim.totalReturn >= 0 ? 'text-green-500' : 'text-red-500'}">
                                ${sim.totalReturn >= 0 ? '+' : ''}${sim.totalReturn.toFixed(2)}%
                            </span>
                        </div>
                    </div>
                </div>
            `).join('');
        }
        
        updateStats();
    } catch (error) {
        console.error('Error fetching simulations:', error);
    }
}

// Update stats
function updateStats() {
    fetch('/api/simulations')
        .then(res => res.json())
        .then(data => {
            const sims = data.simulations;
            document.getElementById('total-simulations').textContent = sims.length;
            
            const totalBots = sims.reduce((sum, sim) => sum + sim.activeBots, 0);
            document.getElementById('total-bots').textContent = totalBots;
            
            const totalVolume = sims.reduce((sum, sim) => sum + sim.totalValue, 0);
            document.getElementById('total-volume').textContent = `$${totalVolume.toFixed(0)}`;
        })
        .catch(err => console.error('Error updating stats:', err));
}

// Start uptime counter with actual server uptime
async function startUptimeCounter() {
    try {
        // Fetch actual server uptime
        const response = await fetch('/api/stats');
        const stats = await response.json();
        const serverStartTime = stats.startTime;
        
        // Update uptime display every second
        setInterval(() => {
            const elapsed = Date.now() - serverStartTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            
            document.getElementById('uptime').textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    } catch (error) {
        console.error('Failed to fetch server stats:', error);
        // Fallback to client-side counter
        const startTime = Date.now();
        setInterval(() => {
            const elapsed = Date.now() - startTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            
            document.getElementById('uptime').textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
}

// Auto-refresh simulations every 5 seconds
setInterval(fetchSimulations, 5000);