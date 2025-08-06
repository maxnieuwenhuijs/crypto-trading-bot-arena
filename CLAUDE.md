# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
# Start the server (production)
npm start

# Start with auto-reload (development)
npm run dev

# Install dependencies
npm install

# Management CLI - list/delete simulations
node manage.js list
node manage.js delete <simulationId>
node manage.js delete-all
node manage.js logs
```

### Common Tasks
```bash
# Test individual components
node test-bot.js          # Test bot functionality
node test-strategy.js     # Test strategy execution
node test-simulation.js   # Test full simulation
node test-exchange.js     # Test exchange connection

# Run linting (if configured)
npm run lint
npm run typecheck
```

## Architecture Overview

### Core Systems

**Trading Bot Arena**: Multi-strategy cryptocurrency trading simulation platform where bots compete in real-time using live exchange data.

**Key Components**:
1. **Bot Engine** (`core/Bot.js`): Individual trading bot with balance management, position tracking, and performance metrics. Implements warmup phase to prevent trading on historical data during startup.

2. **Simulation Controller** (`core/Simulation.js`): Orchestrates multiple bots, fetches real-time data via CCXT, implements strike system (3 strikes = elimination for underperforming HODL baseline), runs on 10-second intervals.

3. **Strategy Framework** (`core/Strategy.js` + `strategies/`): Base class for 26+ trading strategies. Each strategy maintains indicator history and generates BUY/SELL/HOLD signals. Custom strategies extend base class with specific logic.

4. **Real-time Communication**: Socket.io broadcasts simulation updates to connected clients. Room-based architecture allows multiple concurrent simulations.

### Data Flow

```
Exchange (via CCXT) → Simulation → Bots → Strategies → Trading Decisions
                           ↓
                    Socket.io Broadcast → Dashboard UI
```

### Strategy Implementation Pattern

All strategies follow this structure:
```javascript
class CustomStrategy extends Strategy {
    constructor() {
        super('Strategy Name', { /* params */ });
    }
    
    analyze(candle) {
        // Update indicators
        // Return 'BUY', 'SELL', or 'HOLD'
    }
}
```

### API Endpoints

- `POST /api/simulations` - Create simulation with selected strategies
- `GET /api/simulations/:id` - Get real-time simulation data
- `POST /api/simulations/:id/stop` - Stop running simulation
- `DELETE /api/simulations/:id` - Remove simulation from memory

### Frontend Architecture

- **Views**: EJS templates (`views/`) - `index-modern.ejs` (setup), `dashboard-modern.ejs` (monitoring)
- **Styling**: Ultra-dark theme with green accents, Tailwind CSS (`public/css/tailwind-output.css`)
- **Real-time Updates**: `public/js/dashboard-modern.js` handles Socket.io events and Chart.js updates

### Important Configuration

- **Port**: 6969 (configured in `.env` or defaults)
- **Exchange**: Default Binance, supports Coinbase, Kraken via CCXT
- **Position Sizing**: 95% of available balance per trade
- **Strike System**: Checked every 24 hours, 3 strikes = elimination
- **Warmup Period**: First 20 candles for indicator initialization

### Key Files to Understand

1. **server.js**: Express setup, Socket.io initialization, route mounting
2. **core/Simulation.js**: Main simulation loop, data fetching, bot coordination
3. **routes/api.js**: Strategy registration, simulation management
4. **strategies/index.js**: Strategy exports and registration
5. **public/js/dashboard-modern.js**: Frontend state management and UI updates

### Performance Considerations

- Candle history limited to 500 entries
- Performance history limited to 100 records per bot
- Socket.io updates throttled to prevent overload
- Efficient indicator calculations with rolling windows

### Adding New Strategies

1. Create new file in `strategies/` extending base `Strategy` class
2. Export in `strategies/index.js`
3. Add case in `routes/api.js` switch statements (2 locations)
4. Add to frontend selection in `public/js/index-modern.js`
5. Add description in `strategies/descriptions.js`

### Debugging Tips

- Check `logs/` directory for simulation-specific logs
- Use `node manage.js logs` to view recent logs
- Socket.io events visible in browser console
- Exchange connection issues logged with full error details

### Common Issues

- **Bots trading immediately**: Ensure warmup phase is implemented
- **Memory leaks**: Check circular buffer limits in Bot.js
- **Socket disconnect**: Automatic reconnection handled by client
- **Exchange rate limits**: CCXT handles with automatic retry