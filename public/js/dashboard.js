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
    updateLeaderboard(data.leaderboard);
    updateHODLComparison(data.hodlPerformance, data.bots);
    updateTradesList(data.recentTrades);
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
    
    grid.innerHTML = bots.map(bot => {
        const hasPosition = bot.position > 0;
        const positionStatus = hasPosition ? 'IN POSITION' : 'CASH';
        let statusColor = hasPosition ? '#f59e0b' : '#10b981';
        
        // Override status for eliminated bots
        let displayStatus = positionStatus;
        if (bot.isEliminated) {
            displayStatus = 'ELIMINATED';
            statusColor = '#ef4444';
        }
        
        // Strike indicators
        const strikeIndicators = '⚠️'.repeat(bot.strikes || 0);
        
        return `
        <div class="bot-card ${bot.isEliminated ? 'eliminated' : ''}" data-description="${bot.description ? bot.description.replace(/"/g, '&quot;') : ''}">
            <div class="bot-header">
                <h3 class="bot-title" style="cursor: help;" title="${bot.description ? bot.description.replace(/"/g, '&quot;') : 'Click for description'}">
                    ${bot.id} - ${bot.strategy} ${strikeIndicators}
                    <span class="info-icon" style="font-size: 12px; margin-left: 5px;">ℹ️</span>
                </h3>
                <div class="bot-status" style="background: ${statusColor}; padding: 2px 8px; border-radius: 4px; font-size: 10px;">
                    ${displayStatus}
                </div>
            </div>
            <div class="bot-description" style="display: none; padding: 10px; background: rgba(99, 102, 241, 0.1); border-radius: 8px; margin: 10px 0; font-size: 12px; line-height: 1.5;">
                ${bot.description || 'No description available'}
            </div>
            <div class="bot-metrics">
                <div class="bot-metric">
                    <span class="bot-metric-label">Cash Balance</span>
                    <span class="bot-metric-value">$${bot.balance.toFixed(2)}</span>
                </div>
                ${hasPosition ? `
                <div class="bot-metric">
                    <span class="bot-metric-label">Invested</span>
                    <span class="bot-metric-value">$${bot.investedAmount.toFixed(2)}</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Position Value</span>
                    <span class="bot-metric-value">$${bot.currentPositionValue.toFixed(2)}</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Unrealized P&L</span>
                    <span class="bot-metric-value ${bot.unrealizedPnL >= 0 ? 'positive' : 'negative'}">
                        $${bot.unrealizedPnL.toFixed(2)} (${bot.unrealizedPnLPercent.toFixed(2)}%)
                    </span>
                </div>
                ` : `
                <div class="bot-metric">
                    <span class="bot-metric-label">Initial Balance</span>
                    <span class="bot-metric-value">$${bot.initialBalance.toFixed(2)}</span>
                </div>
                `}
                <div class="bot-metric">
                    <span class="bot-metric-label">Total Value</span>
                    <span class="bot-metric-value" style="font-weight: bold;">$${bot.currentValue.toFixed(2)}</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Total Return</span>
                    <span class="bot-metric-value ${bot.totalReturn >= 0 ? 'positive' : 'negative'}" style="font-weight: bold;">
                        ${bot.totalReturn >= 0 ? '+' : ''}${bot.totalReturn.toFixed(2)}%
                    </span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Realized Profit</span>
                    <span class="bot-metric-value ${bot.totalProfit >= 0 ? 'positive' : 'negative'}">
                        $${bot.totalProfit.toFixed(2)}
                    </span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Trades</span>
                    <span class="bot-metric-value">${bot.trades}</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Win Rate</span>
                    <span class="bot-metric-value">${bot.winRate.toFixed(1)}%</span>
                </div>
                <div class="bot-metric">
                    <span class="bot-metric-label">Max Drawdown</span>
                    <span class="bot-metric-value">${bot.maxDrawdown.toFixed(1)}%</span>
                </div>
            </div>
        </div>
    `}).join('');
    
    // Add click handlers for bot descriptions
    setTimeout(() => {
        document.querySelectorAll('.bot-title').forEach(title => {
            title.addEventListener('click', function(e) {
                e.stopPropagation();
                const card = this.closest('.bot-card');
                const description = card.querySelector('.bot-description');
                if (description) {
                    description.style.display = description.style.display === 'none' ? 'block' : 'none';
                }
            });
        });
    }, 100);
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

function updateLeaderboard(leaderboard) {
    const container = document.getElementById('leaderboard');
    if (!leaderboard || leaderboard.length === 0) {
        container.innerHTML = '<div class="no-data">No data yet</div>';
        return;
    }
    
    container.innerHTML = leaderboard.map((bot, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
        return `
            <div class="leaderboard-item">
                <span class="rank">${medal}</span>
                <span class="strategy">${bot.strategy}</span>
                <span class="return ${bot.totalReturn >= 0 ? 'positive' : 'negative'}">
                    ${bot.totalReturn >= 0 ? '+' : ''}${bot.totalReturn.toFixed(2)}%
                </span>
            </div>
        `;
    }).join('');
}

function updateHODLComparison(hodlPerformance, allBots) {
    const container = document.getElementById('hodl-stats');
    if (!hodlPerformance) {
        container.innerHTML = '<div class="no-data">HODL bot not initialized</div>';
        return;
    }
    
    // Calculate how many bots are beating HODL
    const beatingHODL = allBots.filter(bot => bot.totalReturn > hodlPerformance.totalReturn).length;
    const totalBots = allBots.length - 1; // Exclude HODL itself
    
    container.innerHTML = `
        <div class="hodl-metric">
            <span class="label">HODL Return:</span>
            <span class="value ${hodlPerformance.totalReturn >= 0 ? 'positive' : 'negative'}">
                ${hodlPerformance.totalReturn >= 0 ? '+' : ''}${hodlPerformance.totalReturn.toFixed(2)}%
            </span>
        </div>
        <div class="hodl-metric">
            <span class="label">Bots Beating HODL:</span>
            <span class="value">${beatingHODL} / ${totalBots}</span>
        </div>
        <div class="hodl-metric">
            <span class="label">HODL Position Value:</span>
            <span class="value">$${hodlPerformance.currentValue.toFixed(2)}</span>
        </div>
    `;
}

function updateTradesList(trades) {
    const tbody = document.getElementById('trades-list');
    if (!trades || trades.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">No trades yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = trades.slice(0, 20).map(trade => {
        const time = new Date(trade.timestamp).toLocaleTimeString();
        const profit = trade.type === 'SELL' ? (trade.profit || 0) : null;
        
        return `
            <tr>
                <td>${time}</td>
                <td>${trade.strategy}</td>
                <td class="${trade.type.toLowerCase()}">${trade.type}</td>
                <td>$${trade.price.toFixed(2)}</td>
                <td>${trade.amount.toFixed(6)}</td>
                <td>${profit !== null ? `$${profit.toFixed(2)}` : '-'}</td>
            </tr>
        `;
    }).join('');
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