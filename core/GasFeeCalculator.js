/**
 * Gas Fee Calculator for simulating realistic trading costs
 * Supports multiple exchanges and dynamic fee structures
 */
class GasFeeCalculator {
    constructor(exchange = 'binance', config = {}) {
        this.exchange = exchange.toLowerCase();
        this.config = {
            // Default fee percentages by exchange (maker/taker fees)
            binance: { maker: 0.001, taker: 0.001 }, // 0.1%
            coinbase: { maker: 0.005, taker: 0.006 }, // 0.5% / 0.6%
            kraken: { maker: 0.0016, taker: 0.0026 }, // 0.16% / 0.26%
            ...config
        };
        
        // Network gas fees for different chains (in USD equivalent)
        this.networkFees = {
            ethereum: { base: 20, priority: 5 }, // Base fee + priority fee
            binanceSmartChain: { base: 0.5, priority: 0.1 },
            polygon: { base: 0.01, priority: 0.002 },
            arbitrum: { base: 0.5, priority: 0.1 }
        };
        
        // Default to BSC for Binance, ETH for others
        this.defaultNetwork = exchange === 'binance' ? 'binanceSmartChain' : 'ethereum';
    }
    
    /**
     * Calculate total trading fee including exchange fee and network gas
     * @param {number} amount - Trade amount in USD
     * @param {string} type - 'BUY' or 'SELL'
     * @param {boolean} isMaker - Whether this is a maker order (limit) or taker (market)
     * @param {string} network - Blockchain network for gas calculation
     * @returns {object} Fee breakdown
     */
    calculateTradingFee(amount, type = 'BUY', isMaker = false, network = null) {
        const exchangeFees = this.config[this.exchange] || this.config.binance;
        const feeRate = isMaker ? exchangeFees.maker : exchangeFees.taker;
        
        // Exchange fee as percentage of trade amount
        const exchangeFee = amount * feeRate;
        
        // Network gas fee (fixed cost regardless of trade size)
        const selectedNetwork = network || this.defaultNetwork;
        const networkFee = this.calculateNetworkFee(selectedNetwork, type);
        
        // Total fee
        const totalFee = exchangeFee + networkFee;
        
        return {
            exchangeFee: parseFloat(exchangeFee.toFixed(4)),
            networkFee: parseFloat(networkFee.toFixed(4)),
            totalFee: parseFloat(totalFee.toFixed(4)),
            feeRate: feeRate,
            effectiveRate: totalFee / amount,
            network: selectedNetwork,
            exchange: this.exchange
        };
    }
    
    /**
     * Calculate network gas fee based on current conditions
     * @param {string} network - Blockchain network
     * @param {string} type - Transaction type
     * @returns {number} Gas fee in USD
     */
    calculateNetworkFee(network, type) {
        const fees = this.networkFees[network] || this.networkFees.ethereum;
        
        // Simulate variable gas prices (can be enhanced with real-time data)
        const congestionMultiplier = this.getNetworkCongestion();
        const baseFee = fees.base * congestionMultiplier;
        const priorityFee = fees.priority * congestionMultiplier;
        
        // Complex transactions (like DEX swaps) cost more
        const complexityMultiplier = type === 'SWAP' ? 1.5 : 1.0;
        
        return (baseFee + priorityFee) * complexityMultiplier;
    }
    
    /**
     * Simulate network congestion (can be replaced with real API data)
     * @returns {number} Congestion multiplier
     */
    getNetworkCongestion() {
        // Simulate time-based congestion patterns
        const hour = new Date().getHours();
        
        // Higher congestion during peak trading hours (9-17 UTC)
        if (hour >= 9 && hour <= 17) {
            return 1.5 + Math.random() * 0.5; // 1.5x to 2x
        } else if (hour >= 0 && hour <= 4) {
            return 0.7 + Math.random() * 0.3; // 0.7x to 1x
        } else {
            return 1.0 + Math.random() * 0.3; // 1x to 1.3x
        }
    }
    
    /**
     * Calculate cumulative fees for multiple trades
     * @param {Array} trades - Array of trade objects
     * @returns {object} Cumulative fee statistics
     */
    calculateCumulativeFees(trades) {
        let totalExchangeFees = 0;
        let totalNetworkFees = 0;
        let totalVolume = 0;
        
        trades.forEach(trade => {
            const fees = this.calculateTradingFee(
                trade.amount || trade.price * trade.quantity,
                trade.type,
                trade.isMaker || false
            );
            
            totalExchangeFees += fees.exchangeFee;
            totalNetworkFees += fees.networkFee;
            totalVolume += trade.amount || trade.price * trade.quantity;
        });
        
        return {
            totalExchangeFees: parseFloat(totalExchangeFees.toFixed(2)),
            totalNetworkFees: parseFloat(totalNetworkFees.toFixed(2)),
            totalFees: parseFloat((totalExchangeFees + totalNetworkFees).toFixed(2)),
            totalVolume: parseFloat(totalVolume.toFixed(2)),
            averageFeeRate: (totalExchangeFees + totalNetworkFees) / totalVolume,
            tradesCount: trades.length,
            averageFeePerTrade: (totalExchangeFees + totalNetworkFees) / trades.length
        };
    }
    
    /**
     * Update fee configuration
     * @param {string} exchange - Exchange name
     * @param {object} fees - New fee structure
     */
    updateFees(exchange, fees) {
        this.config[exchange.toLowerCase()] = fees;
    }
    
    /**
     * Get optimal trading parameters to minimize fees
     * @param {number} amount - Trade amount
     * @returns {object} Recommendations
     */
    getOptimalTradingParams(amount) {
        const recommendations = [];
        
        // Check if maker order would be cheaper
        const makerFee = this.calculateTradingFee(amount, 'BUY', true);
        const takerFee = this.calculateTradingFee(amount, 'BUY', false);
        
        if (makerFee.totalFee < takerFee.totalFee) {
            recommendations.push({
                type: 'USE_LIMIT_ORDER',
                saving: takerFee.totalFee - makerFee.totalFee,
                description: `Use limit orders to save $${(takerFee.totalFee - makerFee.totalFee).toFixed(2)} per trade`
            });
        }
        
        // Check optimal network
        let lowestNetworkFee = Infinity;
        let optimalNetwork = '';
        
        Object.keys(this.networkFees).forEach(network => {
            const fee = this.calculateNetworkFee(network, 'BUY');
            if (fee < lowestNetworkFee) {
                lowestNetworkFee = fee;
                optimalNetwork = network;
            }
        });
        
        if (optimalNetwork !== this.defaultNetwork) {
            recommendations.push({
                type: 'SWITCH_NETWORK',
                network: optimalNetwork,
                saving: this.calculateNetworkFee(this.defaultNetwork, 'BUY') - lowestNetworkFee,
                description: `Switch to ${optimalNetwork} to reduce network fees`
            });
        }
        
        // Check if batching trades would be beneficial
        if (amount < 1000) {
            recommendations.push({
                type: 'BATCH_TRADES',
                description: 'Consider batching small trades to amortize network fees'
            });
        }
        
        return {
            recommendations,
            estimatedFees: makerFee,
            optimalNetwork
        };
    }
}

module.exports = GasFeeCalculator;