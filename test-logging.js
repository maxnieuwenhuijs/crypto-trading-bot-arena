const Logger = require('./utils/logger');

const logger = new Logger('Test');

logger.info('Testing info log');
logger.debug('Testing debug log', { data: 'test data' });
logger.warn('Testing warning log');
logger.error('Testing error log', { error: 'test error' });
logger.success('Testing success log');

console.log('\nLog file should be created in logs/ directory');
console.log('Check logs/ directory for test-*.log file');