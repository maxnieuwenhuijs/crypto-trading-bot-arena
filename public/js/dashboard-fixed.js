const socket = io();
let priceChart, performanceChart;
let simulationData = null;
let startTime = Date.now();

socket.on('connect', () => {
    console.log('Connected to server');
    socket.emit('join-simulation', simulationId);
    
    // Fetch initial data
    fetchSimulationData();
});

socket.on('simulation-update', (data) => {
    simulationData = data;
    updateDashboard(data);
});

function initCharts() {
    const priceCtx = document.getElementById('price-chart').getContext('2d');
    const performanceCtx = document.getElementById('performance-chart').getContext('2d');

    priceChart = new Chart(priceCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Price',
                data: [],
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 2,
                tension: 0.1,
                pointRadius: 0,
                pointHoverRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        color: '#333333',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#a0a0a0',
                        maxRotation: 0,
                        maxTicksLimit: 10
                    }
                },
                y: {
                    grid: {
                        color: '#333333',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#a0a0a0',
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });

    performanceChart = new Chart(performanceCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: []
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    labels: {
                        color: '#a0a0a0'
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: '#333333',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#a0a0a0',
                        maxRotation: 0,
                        maxTicksLimit: 10
                    }
                },
                y: {
                    grid: {
                        color: '#333333',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#a0a0a0',
                        callback: function(value) {
                            return value.toFixed(2) + '%';
                        }
                    }
                }
            }
        }
    });
}

function updateDashboard(data) {
    const totalProfit = data.bots.reduce((sum, bot) => sum + bot.totalProfit, 0);

    document.getElementById('total-profit').textContent = '$' + totalProfit.toFixed(2);
    document.getElementById('total-value').textContent = '$' + data.totalValue.toFixed(2);
    
    const returnElement = document.getElementById('total-return');
    returnElement.textContent = data.totalReturn.toFixed(2) + '%';
    returnElement.className = data.totalReturn >= 0 ? 'metric-change positive' : 'metric-change negative';
    
    document.getElementById('active-bots').textContent = data.activeBots;
    document.getElementById('total-trades').textContent = data.totalTrades;
    
    if (data.candles && data.candles.length > 0) {
        const lastCandle = data.candles[data.candles.length - 1];
        document.getElementById('current-price').textContent = '$' + lastCandle.close.toFixed(2);
        
        updatePriceChart(data.candles);
    }
    
    updateBotsGrid(data.bots);
    updatePerformanceChart(data.bots);
    updateRuntime(data.startTime);
}

function updatePriceChart(candles) {
    if (!candles || candles.length === 0) return;
    
    // Keep only last 50 candles for performance
    const recentCandles = candles.slice(-50);
    const labels = recentCandles.map(c => {
        const date = new Date(c.timestamp);
        return date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
        });
    });
    const prices = recentCandles.map(c => c.close);
    
    priceChart.data.labels = labels;
    priceChart.data.datasets[0].data = prices;
    priceChart.update('none');
}

function updatePerformanceChart(bots) {
    // Only update if we have bots with performance data
    if (!bots || bots.length === 0) return;
    
    // Check if datasets need to be initialized or updated
    const existingDatasets = performanceChart.data.datasets;
    
    bots.forEach((bot, index) => {
        const existingDataset = existingDatasets.find(ds => ds.label === bot.strategy);
        
        if (!existingDataset) {
            // Add new dataset for new bot
            performanceChart.data.datasets.push({
                label: bot.strategy,
                data: [],
                borderColor: getColor(index),
                backgroundColor: 'transparent',
                borderWidth: 2,
                tension: 0.1
            });
        }
    });
    
    // Update the latest data point only
    if (simulationData && simulationData.bots) {
        simulationData.bots.forEach((bot) => {
            const dataset = performanceChart.data.datasets.find(ds => ds.label === bot.strategy);
            if (dataset && bot.performance && bot.performance.length > 0) {
                const latestPerf = bot.performance[bot.performance.length - 1];
                const timeLabel = new Date(latestPerf.timestamp).toLocaleTimeString();
                
                // Add new time label if it doesn't exist
                if (!performanceChart.data.labels.includes(timeLabel)) {
                    performanceChart.data.labels.push(timeLabel);
                    
                    // Keep only last 50 data points
                    if (performanceChart.data.labels.length > 50) {
                        performanceChart.data.labels.shift();
                        performanceChart.data.datasets.forEach(ds => {
                            if (ds.data.length > 50) {
                                ds.data.shift();
                            }
                        });
                    }
                }
                
                // Update dataset with latest return percentage
                const labelIndex = performanceChart.data.labels.indexOf(timeLabel);
                if (labelIndex !== -1) {
                    dataset.data[labelIndex] = latestPerf.returnPct;
                }
            }
        });
    }
    
    performanceChart.update('none'); // Use 'none' mode for better performance
}

function updateBotsGrid(bots) {
    const grid = document.getElementById('bots-grid');
    
    grid.innerHTML = bots.map(bot => `
        <div class="bot-card">
            <div class="bot-header">
                <h3>${bot.id} - ${bot.strategy}</h3>
                <div class="bot-status"></div>
            </div>
            <div class="bot-metrics">
                <div class="bot-metric">
                    <span class="bot-metric-label">Balance</span>
                    <span class="bot-metric-value">$${bot.balance.toFixed(2)}</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Position</span>
                    <span class="bot-metric-value">${bot.position.toFixed(6)}</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Return</span>
                    <span class="bot-metric-value ${bot.totalReturn >= 0 ? 'positive' : 'negative'}">${bot.totalReturn.toFixed(2)}%</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Win Rate</span>
                    <span class="bot-metric-value">${bot.winRate.toFixed(1)}%</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Trades</span>
                    <span class="bot-metric-value">${bot.trades}</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Max Drawdown</span>
                    <span class="bot-metric-value">${bot.maxDrawdown.toFixed(1)}%</span>
                </div>
            </div>
        </div>
    `).join('');
}

function updateRuntime(startTime) {
    const runtime = Date.now() - startTime;
    const hours = Math.floor(runtime / 3600000);
    const minutes = Math.floor((runtime % 3600000) / 60000);
    const seconds = Math.floor((runtime % 60000) / 1000);
    
    document.getElementById('runtime').textContent = 
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function getColor(index) {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
    return colors[index % colors.length];
}

document.getElementById('stop-simulation').addEventListener('click', async () => {
    if (confirm('Are you sure you want to stop this simulation?')) {
        try {
            const response = await fetch(`/api/simulations/${simulationId}/stop`, {
                method: 'POST'
            });
            
            if (response.ok) {
                alert('Simulation stopped');
                window.location.href = '/';
            }
        } catch (error) {
            console.error('Error stopping simulation:', error);
        }
    }
});

async function fetchSimulationData() {
    try {
        const response = await fetch(`/api/simulations/${simulationId}`);
        if (response.ok) {
            const data = await response.json();
            simulationData = data;
            updateDashboard(data);
        } else {
            console.error('Failed to fetch simulation data');
        }
    } catch (error) {
        console.error('Error fetching simulation data:', error);
    }
}

initCharts();

// Fetch data every 2 seconds as backup if WebSocket fails
setInterval(fetchSimulationData, 2000);

setInterval(() => {
    if (simulationData) {
        updateRuntime(simulationData.startTime);
    }
}, 1000);