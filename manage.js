#!/usr/bin/env node

const axios = require('axios');
const Logger = require('./utils/logger');

const logger = new Logger('Manager');
const BASE_URL = 'http://localhost:6969/api';

const commands = {
    list: async () => {
        try {
            const response = await axios.get(`${BASE_URL}/simulations`);
            const simulations = response.data.simulations;
            
            if (simulations.length === 0) {
                console.log('No active simulations');
                return;
            }
            
            console.log('\nActive Simulations:');
            console.log('==================');
            simulations.forEach(sim => {
                console.log(`\nID: ${sim.id}`);
                console.log(`Symbol: ${sim.config.symbol}`);
                console.log(`Exchange: ${sim.config.exchange}`);
                console.log(`Running: ${sim.isRunning}`);
                console.log(`Bots: ${sim.activeBots}`);
                console.log(`Total Return: ${sim.totalReturn.toFixed(2)}%`);
                console.log(`Runtime: ${Math.floor(sim.runtime / 60000)} minutes`);
            });
        } catch (error) {
            logger.error('Failed to list simulations', { error: error.message });
        }
    },
    
    delete: async (simulationId) => {
        try {
            if (!simulationId) {
                console.log('Usage: node manage.js delete <simulation-id>');
                return;
            }
            
            const response = await axios.delete(`${BASE_URL}/simulations/${simulationId}`);
            console.log(response.data.message);
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log('Simulation not found');
            } else {
                logger.error('Failed to delete simulation', { error: error.message });
            }
        }
    },
    
    deleteAll: async () => {
        try {
            const response = await axios.delete(`${BASE_URL}/simulations`);
            console.log(response.data.message);
        } catch (error) {
            logger.error('Failed to delete all simulations', { error: error.message });
        }
    },
    
    logs: async () => {
        const fs = require('fs');
        const path = require('path');
        const logDir = path.join(__dirname, 'logs');
        
        try {
            const files = fs.readdirSync(logDir);
            const logFiles = files.filter(f => f.endsWith('.log'));
            
            if (logFiles.length === 0) {
                console.log('No log files found');
                return;
            }
            
            console.log('\nAvailable log files:');
            console.log('===================');
            logFiles.forEach((file, index) => {
                console.log(`${index + 1}. ${file}`);
            });
            
            console.log('\nTo view a log file, use: tail -f logs/<filename>');
        } catch (error) {
            console.log('No logs directory found');
        }
    },
    
    help: () => {
        console.log(`
Crypto Trading Bot Manager
========================

Commands:
  node manage.js list              - List all active simulations
  node manage.js delete <id>       - Delete a specific simulation
  node manage.js delete-all        - Delete all simulations
  node manage.js logs              - List available log files
  node manage.js help              - Show this help message

Examples:
  node manage.js list
  node manage.js delete sim_1234567890
  node manage.js delete-all
        `);
    }
};

// Parse command line arguments
const [,, command, ...args] = process.argv;

// Execute command
switch (command) {
    case 'list':
        commands.list();
        break;
    case 'delete':
        commands.delete(args[0]);
        break;
    case 'delete-all':
        commands.deleteAll();
        break;
    case 'logs':
        commands.logs();
        break;
    case 'help':
    case undefined:
        commands.help();
        break;
    default:
        console.log(`Unknown command: ${command}`);
        commands.help();
}