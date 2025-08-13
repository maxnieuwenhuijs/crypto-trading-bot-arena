const express = require('express');
const router = express.Router();
const Simulation = require('../core/Simulation');
const { MACrossoverStrategy, RSIStrategy, BollingerBandsStrategy } = require('../core/Strategy');
const customStrategies = require('../strategies');
const Logger = require('../utils/logger');

const logger = new Logger('API');

const getSimulations = () => {
    const { simulations } = require('../server');
    return simulations;
};

const getServerStats = () => {
    const { serverStartTime } = require('../server');
    return {
        uptime: Date.now() - serverStartTime,
        startTime: serverStartTime
    };
};

router.get('/stats', (req, res) => {
    const stats = getServerStats();
    res.json(stats);
});

router.get('/simulations', (req, res) => {
    logger.info('Fetching all simulations');
    const simulations = getSimulations();
    const simulationsList = Array.from(simulations.values()).map(sim => sim.getStatus());
    logger.debug('Found simulations', { count: simulationsList.length });
    res.json({ simulations: simulationsList });
});

router.post('/simulations', async (req, res) => {
    try {
        const { exchange, symbol, timeframe, startBalance, strategies, balanceMode, strikeSystem } = req.body;
        logger.info('Creating new simulation', req.body);
        
        const simulations = getSimulations();
        const simulationId = `sim_${Date.now()}`;
        const config = {
            exchange,
            symbol,
            timeframe,
            startBalance,
            balanceMode: balanceMode || 'split',
            strikeSystem: strikeSystem !== false
        };
        
        const simulation = new Simulation(simulationId, config);
        
        for (const strategyType of req.body.strategies) {
            let strategy;
            switch (strategyType) {
                case 'ma-crossover':
                    strategy = new MACrossoverStrategy();
                    break;
                case 'rsi':
                    strategy = new RSIStrategy();
                    break;
                case 'bollinger':
                    strategy = new BollingerBandsStrategy();
                    break;
                case 'anomaly-hunter':
                    strategy = new customStrategies.AnomalyHunter();
                    break;
                case 'astro-aroon':
                    strategy = new customStrategies.AstroAroon();
                    break;
                case 'blackhole-balance':
                    strategy = new customStrategies.BlackholeBalance();
                    break;
                case 'celestial-centurion':
                    strategy = new customStrategies.CelestialCenturion();
                    break;
                case 'comet-catcher':
                    strategy = new customStrategies.CometCatcher();
                    break;
                case 'cosmic-crossover':
                    strategy = new customStrategies.CosmicCrossover();
                    break;
                case 'galactic-gann':
                    strategy = new customStrategies.GalacticGann();
                    break;
                case 'gravity-guard':
                    strategy = new customStrategies.GravityGuard();
                    break;
                case 'interstellar-investor':
                    strategy = new customStrategies.InterstellarInvestor();
                    break;
                case 'lunar-lasso':
                    strategy = new customStrategies.LunarLasso();
                    break;
                case 'momentum-moonshot':
                    strategy = new customStrategies.MomentumMoonshot();
                    break;
                case 'nebula-napper':
                    strategy = new customStrategies.NebulaNapper();
                    break;
                case 'oracle-oscillator':
                    strategy = new customStrategies.OracleOscillator();
                    break;
                case 'orbit-oscillator':
                    strategy = new customStrategies.OrbitOscillator();
                    break;
                case 'pulsar-pivot':
                    strategy = new customStrategies.PulsarPivot();
                    break;
                case 'quasar-quake':
                    strategy = new customStrategies.QuasarQuake();
                    break;
                case 'solar-sail':
                    strategy = new customStrategies.SolarSail();
                    break;
                case 'starship-stoch':
                    strategy = new customStrategies.StarshipStoch();
                    break;
                case 'supernova-surge':
                    strategy = new customStrategies.SupernovaSurge();
                    break;
                case 'vortex-voyager':
                    strategy = new customStrategies.VortexVoyager();
                    break;
                case 'warp-drive':
                    strategy = new customStrategies.WarpDrive();
                    break;
                case 'gorilla-darts':
                    strategy = new customStrategies.GorillaWithDarts();
                    break;
                case 'crypto-jaapie':
                    strategy = new customStrategies.CryptoJaapie();
                    break;
                default:
                    continue;
            }
            await simulation.addBot(strategy);
        }
        
        simulations.set(simulationId, simulation);
        await simulation.start();
        
        logger.success('Simulation created successfully', { simulationId });
        res.json({ success: true, simulationId });
    } catch (error) {
        logger.error('Error creating simulation', { error: error.message });
        res.status(500).json({ success: false, error: error.message });
    }
});

router.get('/simulations/:id', (req, res) => {
    const simulationId = req.params.id;
    logger.debug('Fetching simulation', { simulationId });
    
    const simulations = getSimulations();
    const simulation = simulations.get(simulationId);
    
    if (!simulation) {
        logger.warn('Simulation not found', { simulationId });
        return res.status(404).json({ error: 'Simulation not found' });
    }
    
    const status = simulation.getStatus();
    logger.debug('Simulation status retrieved', { simulationId, bots: status.bots.length });
    res.json(status);
});

router.post('/simulations/:id/stop', (req, res) => {
    const simulationId = req.params.id;
    logger.info('Stopping simulation', { simulationId });
    
    const simulations = getSimulations();
    const simulation = simulations.get(simulationId);
    
    if (!simulation) {
        logger.warn('Simulation not found for stop', { simulationId });
        return res.status(404).json({ error: 'Simulation not found' });
    }
    
    simulation.stop();
    simulations.delete(simulationId);
    logger.success('Simulation stopped and removed', { simulationId });
    res.json({ success: true });
});

router.post('/simulations/:id/bots', async (req, res) => {
    const simulations = getSimulations();
    const simulation = simulations.get(req.params.id);
    
    if (!simulation) {
        return res.status(404).json({ error: 'Simulation not found' });
    }
    
    const { strategy: strategyType } = req.body;
    let strategy;
    
    switch (strategyType) {
        case 'ma-crossover':
            strategy = new MACrossoverStrategy();
            break;
        case 'rsi':
            strategy = new RSIStrategy();
            break;
        case 'bollinger':
            strategy = new BollingerBandsStrategy();
            break;
        case 'anomaly-hunter':
            strategy = new customStrategies.AnomalyHunter();
            break;
        case 'astro-aroon':
            strategy = new customStrategies.AstroAroon();
            break;
        case 'blackhole-balance':
            strategy = new customStrategies.BlackholeBalance();
            break;
        case 'celestial-centurion':
            strategy = new customStrategies.CelestialCenturion();
            break;
        case 'comet-catcher':
            strategy = new customStrategies.CometCatcher();
            break;
        case 'cosmic-crossover':
            strategy = new customStrategies.CosmicCrossover();
            break;
        case 'galactic-gann':
            strategy = new customStrategies.GalacticGann();
            break;
        case 'gravity-guard':
            strategy = new customStrategies.GravityGuard();
            break;
        case 'interstellar-investor':
            strategy = new customStrategies.InterstellarInvestor();
            break;
        case 'lunar-lasso':
            strategy = new customStrategies.LunarLasso();
            break;
        case 'momentum-moonshot':
            strategy = new customStrategies.MomentumMoonshot();
            break;
        case 'nebula-napper':
            strategy = new customStrategies.NebulaNapper();
            break;
        case 'oracle-oscillator':
            strategy = new customStrategies.OracleOscillator();
            break;
        case 'orbit-oscillator':
            strategy = new customStrategies.OrbitOscillator();
            break;
        case 'pulsar-pivot':
            strategy = new customStrategies.PulsarPivot();
            break;
        case 'quasar-quake':
            strategy = new customStrategies.QuasarQuake();
            break;
        case 'solar-sail':
            strategy = new customStrategies.SolarSail();
            break;
        case 'starship-stoch':
            strategy = new customStrategies.StarshipStoch();
            break;
        case 'supernova-surge':
            strategy = new customStrategies.SupernovaSurge();
            break;
        case 'vortex-voyager':
            strategy = new customStrategies.VortexVoyager();
            break;
        case 'warp-drive':
            strategy = new customStrategies.WarpDrive();
            break;
        case 'gorilla-darts':
            strategy = new customStrategies.GorillaWithDarts();
            break;
        case 'crypto-jaapie':
            strategy = new customStrategies.CryptoJaapie();
            break;
        default:
            return res.status(400).json({ error: 'Invalid strategy type' });
    }
    
    const bot = await simulation.addBot(strategy);
    res.json({ success: true, bot: bot.getStats() });
});

// Delete a single simulation
router.delete('/simulations/:id', (req, res) => {
    const simulationId = req.params.id;
    logger.info('Deleting simulation', { simulationId });
    
    const simulations = getSimulations();
    const simulation = simulations.get(simulationId);
    
    if (!simulation) {
        logger.warn('Simulation not found for deletion', { simulationId });
        return res.status(404).json({ error: 'Simulation not found' });
    }
    
    // Stop the simulation if running
    if (simulation.isRunning) {
        simulation.stop();
    }
    
    simulations.delete(simulationId);
    logger.success('Simulation deleted', { simulationId });
    res.json({ success: true, message: 'Simulation deleted successfully' });
});

// Delete all simulations
router.delete('/simulations', (req, res) => {
    logger.info('Deleting all simulations');
    
    const simulations = getSimulations();
    const count = simulations.size;
    
    // Stop all running simulations
    simulations.forEach((simulation, id) => {
        if (simulation.isRunning) {
            simulation.stop();
        }
        logger.debug('Stopped simulation', { simulationId: id });
    });
    
    // Clear all simulations
    simulations.clear();
    
    logger.success('All simulations deleted', { count });
    res.json({ success: true, message: `Deleted ${count} simulations` });
});

module.exports = router;