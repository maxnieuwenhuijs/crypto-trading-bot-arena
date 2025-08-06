const socket = io();
let priceChart, performanceChart, strategyPerfChart, riskChart, winRateChart, volumeChart;
let simulationData = null;
let startTime = Date.now();

// Initialize connection
socket.on('connect', () => {
    console.log('Connected to server');
    socket.emit('join-simulation', simulationId);
    fetchSimulationData();
});

socket.on('simulation-update', (data) => {
    simulationData = data;
    updateDashboard(data);
});

// Tab switching
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.tab;
        
        // Update button states
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        e.currentTarget.classList.add('active');
        
        // Update content visibility
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tab}-tab`).classList.add('active');
        
        // Initialize analytics charts if needed
        if (tab === 'analytics' && !strategyPerfChart) {
            initAnalyticsCharts();
        }
    });
});

// Initialize main charts
function initCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            intersect: false,
            mode: 'index'
        },
        plugins: {
            legend: {
                labels: { color: '#808080' }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                ticks: { color: '#606060' }
            },
            y: {
                grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                ticks: { color: '#606060' }
            }
        }
    };

    // Price chart
    const priceCtx = document.getElementById('price-chart').getContext('2d');
    priceChart = new Chart(priceCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Price',
                data: [],
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                borderWidth: 2,
                tension: 0.1,
                pointRadius: 0
            }]
        },
        options: {
            ...chartOptions,
            plugins: { legend: { display: false } },
            scales: {
                ...chartOptions.scales,
                y: {
                    ...chartOptions.scales.y,
                    ticks: {
                        color: '#606060',
                        callback: value => '$' + value.toLocaleString()
                    }
                }
            }
        }
    });

    // Performance chart
    const performanceCtx = document.getElementById('performance-chart').getContext('2d');
    performanceChart = new Chart(performanceCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: []
        },
        options: {
            ...chartOptions,
            scales: {
                ...chartOptions.scales,
                y: {
                    ...chartOptions.scales.y,
                    ticks: {
                        color: '#606060',
                        callback: value => value.toFixed(2) + '%'
                    }
                }
            }
        }
    });
}

// Initialize analytics charts
function initAnalyticsCharts() {
    if (!simulationData || !simulationData.bots) return;

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: '#a0a0a0' }
            }
        }
    };

    // Strategy performance
    const strategyCtx = document.getElementById('strategy-performance-chart')?.getContext('2d');
    if (strategyCtx) {
        const strategies = [...new Set(simulationData.bots.map(b => b.strategy))];
        const avgReturns = strategies.map(s => {
            const bots = simulationData.bots.filter(b => b.strategy === s);
            return bots.reduce((sum, b) => sum + b.totalReturn, 0) / bots.length;
        });

        strategyPerfChart = new Chart(strategyCtx, {
            type: 'bar',
            data: {
                labels: strategies,
                datasets: [{
                    label: 'Average Return %',
                    data: avgReturns,
                    backgroundColor: avgReturns.map(r => r >= 0 ? 'rgba(34, 197, 94, 0.5)' : 'rgba(239, 68, 68, 0.5)'),
                    borderColor: avgReturns.map(r => r >= 0 ? '#22c55e' : '#ef4444'),
                    borderWidth: 1
                }]
            },
            options: chartOptions
        });
    }

    // Risk metrics
    const riskCtx = document.getElementById('risk-metrics-chart')?.getContext('2d');
    if (riskCtx) {
        const drawdowns = simulationData.bots.map(b => b.maxDrawdown);
        riskChart = new Chart(riskCtx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Risk vs Return',
                    data: simulationData.bots.map(b => ({
                        x: b.maxDrawdown,
                        y: b.totalReturn
                    })),
                    backgroundColor: 'rgba(99, 102, 241, 0.5)'
                }]
            },
            options: {
                ...chartOptions,
                scales: {
                    x: {
                        title: { display: true, text: 'Max Drawdown %', color: '#a0a0a0' },
                        grid: { color: '#333333' },
                        ticks: { color: '#a0a0a0' }
                    },
                    y: {
                        title: { display: true, text: 'Total Return %', color: '#a0a0a0' },
                        grid: { color: '#333333' },
                        ticks: { color: '#a0a0a0' }
                    }
                }
            }
        });
    }

    // Win rate distribution
    const winRateCtx = document.getElementById('win-rate-chart')?.getContext('2d');
    if (winRateCtx) {
        winRateChart = new Chart(winRateCtx, {
            type: 'doughnut',
            data: {
                labels: ['0-25%', '25-50%', '50-75%', '75-100%'],
                datasets: [{
                    data: [
                        simulationData.bots.filter(b => b.winRate <= 25).length,
                        simulationData.bots.filter(b => b.winRate > 25 && b.winRate <= 50).length,
                        simulationData.bots.filter(b => b.winRate > 50 && b.winRate <= 75).length,
                        simulationData.bots.filter(b => b.winRate > 75).length
                    ],
                    backgroundColor: [
                        'rgba(239, 68, 68, 0.5)',
                        'rgba(251, 146, 60, 0.5)',
                        'rgba(250, 204, 21, 0.5)',
                        'rgba(34, 197, 94, 0.5)'
                    ]
                }]
            },
            options: chartOptions
        });
    }

    // Volume analysis
    const volumeCtx = document.getElementById('volume-chart')?.getContext('2d');
    if (volumeCtx) {
        volumeChart = new Chart(volumeCtx, {
            type: 'line',
            data: {
                labels: simulationData.bots.map(b => b.strategy),
                datasets: [{
                    label: 'Number of Trades',
                    data: simulationData.bots.map(b => b.trades),
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    borderWidth: 2
                }]
            },
            options: chartOptions
        });
    }
}

// Update dashboard
function updateDashboard(data) {
    // Update metrics
    const totalProfit = data.bots.reduce((sum, bot) => sum + bot.totalProfit, 0);
    
    document.getElementById('total-profit').textContent = '$' + totalProfit.toFixed(2);
    document.getElementById('total-profit').className = totalProfit >= 0 ? 'value text-green-500' : 'value text-red-500';
    
    document.getElementById('total-value').textContent = '$' + data.totalValue.toFixed(2);
    
    const returnElement = document.getElementById('total-return');
    returnElement.textContent = data.totalReturn.toFixed(2) + '%';
    returnElement.className = data.totalReturn >= 0 ? 'value text-green-500' : 'value text-red-500';
    
    document.getElementById('active-bots').textContent = data.activeBots;
    document.getElementById('total-trades').textContent = data.totalTrades;
    
    // Update current price
    if (data.candles && data.candles.length > 0) {
        const lastCandle = data.candles[data.candles.length - 1];
        document.getElementById('current-price').textContent = '$' + lastCandle.close.toFixed(2);
        updatePriceChart(data.candles);
    }
    
    // Update other components
    updateBotsGrid(data.bots);
    updatePerformanceChart(data.bots);
    updateLeaderboard(data.leaderboard);
    updateHODLComparison(data.hodlPerformance, data.bots);
    updateTradesList(data.recentTrades);
    updateRuntime(data.startTime);
    
    // Update last update time
    document.getElementById('last-update').textContent = new Date().toLocaleTimeString();
}

// Update price chart
function updatePriceChart(candles) {
    if (!candles || candles.length === 0) return;
    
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

// Update performance chart
function updatePerformanceChart(bots) {
    if (!bots || bots.length === 0) return;
    
    performanceChart.data.datasets = bots.slice(0, 10).map((bot, index) => ({
        label: bot.strategy,
        data: bot.performance ? bot.performance.map(p => p.returnPct) : [],
        borderColor: getColor(index),
        backgroundColor: 'transparent',
        borderWidth: 2,
        tension: 0.1,
        pointRadius: 0
    }));
    
    if (bots[0] && bots[0].performance) {
        performanceChart.data.labels = bots[0].performance.map(p => {
            return new Date(p.timestamp).toLocaleTimeString();
        });
    }
    
    performanceChart.update('none');
}

// Update bots grid
function updateBotsGrid(bots) {
    const grid = document.getElementById('bots-grid');
    
    grid.innerHTML = bots.map(bot => {
        const hasPosition = bot.position > 0;
        const statusBadge = bot.isEliminated ? 
            '<span class="status-badge eliminated">ELIMINATED</span>' :
            hasPosition ? 
            '<span class="status-badge position">IN POSITION</span>' :
            '<span class="status-badge active">ACTIVE</span>';
        
        const cardClass = bot.isEliminated ? 'bot-card eliminated' : 
                          bot.totalReturn > 0 ? 'bot-card profitable' :
                          hasPosition ? 'bot-card in-position' : 'bot-card';
        
        const strikes = '⚠️'.repeat(bot.strikes || 0);
        
        return `
            <div class="${cardClass}">
                <div class="flex items-center justify-between mb-4">
                    <h4 class="font-semibold text-lg">${bot.id} - ${bot.strategy} ${strikes}</h4>
                    ${statusBadge}
                </div>
                
                <div class="space-y-2">
                    <div class="flex justify-between">
                        <span class="text-sm text-muted-foreground">Balance</span>
                        <span class="text-sm font-semibold">$${bot.balance.toFixed(2)}</span>
                    </div>
                    
                    ${hasPosition ? `
                        <div class="flex justify-between">
                            <span class="text-sm text-muted-foreground">Position</span>
                            <span class="text-sm font-semibold">$${bot.currentPositionValue.toFixed(2)}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-sm text-muted-foreground">Unrealized</span>
                            <span class="text-sm font-semibold ${bot.unrealizedPnL >= 0 ? 'text-green-500' : 'text-red-500'}">
                                $${bot.unrealizedPnL.toFixed(2)}
                            </span>
                        </div>
                    ` : ''}
                    
                    <div class="flex justify-between">
                        <span class="text-sm text-muted-foreground">Total Value</span>
                        <span class="text-sm font-bold">$${bot.currentValue.toFixed(2)}</span>
                    </div>
                    
                    <div class="flex justify-between">
                        <span class="text-sm text-muted-foreground">Return</span>
                        <span class="text-sm font-bold ${bot.totalReturn >= 0 ? 'text-green-500' : 'text-red-500'}">
                            ${bot.totalReturn >= 0 ? '+' : ''}${bot.totalReturn.toFixed(2)}%
                        </span>
                    </div>
                    
                    <div class="grid grid-cols-3 gap-2 pt-2 border-t border-border">
                        <div class="text-center">
                            <div class="text-xs text-muted-foreground">Trades</div>
                            <div class="text-sm font-semibold">${bot.trades}</div>
                        </div>
                        <div class="text-center">
                            <div class="text-xs text-muted-foreground">Win Rate</div>
                            <div class="text-sm font-semibold">${bot.winRate.toFixed(1)}%</div>
                        </div>
                        <div class="text-center">
                            <div class="text-xs text-muted-foreground">Drawdown</div>
                            <div class="text-sm font-semibold">${bot.maxDrawdown.toFixed(1)}%</div>
                        </div>
                    </div>
                </div>
                
                ${bot.description ? `
                    <div class="mt-3 pt-3 border-t border-border">
                        <p class="text-xs text-muted-foreground italic">${bot.description}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// Update leaderboard
function updateLeaderboard(leaderboard) {
    const container = document.getElementById('leaderboard');
    if (!leaderboard || leaderboard.length === 0) {
        container.innerHTML = '<div class="text-center text-muted-foreground">No data yet</div>';
        return;
    }
    
    container.innerHTML = leaderboard.map((bot, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
        return `
            <div class="leaderboard-item">
                <div class="flex items-center gap-2">
                    <span class="text-2xl">${medal}</span>
                    <span class="font-medium">${bot.strategy}</span>
                </div>
                <span class="font-bold ${bot.totalReturn >= 0 ? 'text-green-500' : 'text-red-500'}">
                    ${bot.totalReturn >= 0 ? '+' : ''}${bot.totalReturn.toFixed(2)}%
                </span>
            </div>
        `;
    }).join('');
}

// Update HODL comparison
function updateHODLComparison(hodlPerformance, allBots) {
    const container = document.getElementById('hodl-stats');
    if (!hodlPerformance) {
        container.innerHTML = '<div class="text-center text-muted-foreground">HODL bot not initialized</div>';
        return;
    }
    
    const beatingHODL = allBots.filter(bot => bot.totalReturn > hodlPerformance.totalReturn).length;
    const totalBots = allBots.length - 1;
    
    container.innerHTML = `
        <div class="space-y-2">
            <div class="flex justify-between">
                <span class="text-muted-foreground">HODL Return</span>
                <span class="font-semibold ${hodlPerformance.totalReturn >= 0 ? 'text-green-500' : 'text-red-500'}">
                    ${hodlPerformance.totalReturn >= 0 ? '+' : ''}${hodlPerformance.totalReturn.toFixed(2)}%
                </span>
            </div>
            <div class="flex justify-between">
                <span class="text-muted-foreground">Beating HODL</span>
                <span class="font-semibold">${beatingHODL} / ${totalBots}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-muted-foreground">HODL Value</span>
                <span class="font-semibold">$${hodlPerformance.currentValue.toFixed(2)}</span>
            </div>
        </div>
    `;
}

// Update trades list
function updateTradesList(trades) {
    const tbody = document.getElementById('trades-list');
    if (!trades || trades.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted-foreground py-8">No trades yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = trades.slice(0, 20).map(trade => {
        const time = new Date(trade.timestamp).toLocaleTimeString();
        const profit = trade.type === 'SELL' ? (trade.profit || 0) : null;
        
        return `
            <tr>
                <td>${time}</td>
                <td>${trade.strategy}</td>
                <td class="${trade.type === 'BUY' ? 'text-green-500' : 'text-red-500'}">${trade.type}</td>
                <td>$${trade.price.toFixed(2)}</td>
                <td>${trade.amount.toFixed(6)}</td>
                <td>${profit !== null ? 
                    `<span class="${profit >= 0 ? 'text-green-500' : 'text-red-500'}">$${profit.toFixed(2)}</span>` : 
                    '-'}</td>
            </tr>
        `;
    }).join('');
}

// Update runtime
function updateRuntime(startTime) {
    const runtime = Date.now() - startTime;
    const hours = Math.floor(runtime / 3600000);
    const minutes = Math.floor((runtime % 3600000) / 60000);
    const seconds = Math.floor((runtime % 60000) / 1000);
    
    document.getElementById('runtime').textContent = 
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Get color for chart
function getColor(index) {
    const colors = [
        '#22c55e',  // Green (primary)
        '#8b5cf6',  // Purple (accent)
        '#06b6d4',  // Cyan
        '#f59e0b',  // Amber
        '#ec4899',  // Pink
        '#3b82f6',  // Blue
        '#ef4444',  // Red
        '#14b8a6',  // Teal
        '#f97316',  // Orange
        '#a855f7'   // Violet
    ];
    return colors[index % colors.length];
}

// Stop simulation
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

// Fetch simulation data
async function fetchSimulationData() {
    try {
        const response = await fetch(`/api/simulations/${simulationId}`);
        if (response.ok) {
            const data = await response.json();
            simulationData = data;
            updateDashboard(data);
        } else if (response.status === 404) {
            // Simulation not found, redirect to home
            console.log('Simulation not found, redirecting to home...');
            alert('This simulation no longer exists. Redirecting to home page...');
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Error fetching simulation data:', error);
    }
}

// Initialize
initCharts();

// Backup polling
setInterval(fetchSimulationData, 2000);
setInterval(() => {
    if (simulationData) {
        updateRuntime(simulationData.startTime);
    }
}, 1000);