const fs = require('fs');
const path = require('path');

class Logger {
    constructor(name) {
        this.name = name;
        this.logDir = path.join(__dirname, '..', 'logs');
        
        // Create logs directory if it doesn't exist
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
        
        this.logFile = path.join(this.logDir, `${name}-${new Date().toISOString().split('T')[0]}.log`);
    }

    formatMessage(level, message, data = null) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            name: this.name,
            message,
            ...(data && { data })
        };
        return JSON.stringify(logEntry);
    }

    writeToFile(message) {
        fs.appendFileSync(this.logFile, message + '\n');
    }

    log(level, message, data = null) {
        const formattedMessage = this.formatMessage(level, message, data);
        
        // Console output with colors
        const colors = {
            ERROR: '\x1b[31m',
            WARN: '\x1b[33m',
            INFO: '\x1b[36m',
            DEBUG: '\x1b[90m',
            SUCCESS: '\x1b[32m'
        };
        
        const reset = '\x1b[0m';
        const color = colors[level] || reset;
        
        console.log(`${color}[${this.name}] ${level}: ${message}${reset}`, data || '');
        
        // Write to file
        this.writeToFile(formattedMessage);
    }

    error(message, data) {
        this.log('ERROR', message, data);
    }

    warn(message, data) {
        this.log('WARN', message, data);
    }

    info(message, data) {
        this.log('INFO', message, data);
    }

    debug(message, data) {
        this.log('DEBUG', message, data);
    }

    success(message, data) {
        this.log('SUCCESS', message, data);
    }
}

module.exports = Logger;