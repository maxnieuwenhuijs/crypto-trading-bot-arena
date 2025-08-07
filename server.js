const express = require('express');
const path = require('path');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();
const Logger = require('./utils/logger');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 6969;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const simulations = new Map();
const logger = new Logger('Server');

// Track server start time for uptime calculation
const serverStartTime = Date.now();

io.on('connection', (socket) => {
    logger.info('New client connected', { socketId: socket.id });
    
    socket.on('join-simulation', (simulationId) => {
        socket.join(simulationId);
        logger.info(`Client joined simulation`, { socketId: socket.id, simulationId });
    });
    
    socket.on('disconnect', () => {
        logger.info('Client disconnected', { socketId: socket.id });
    });
});

app.get('/', (req, res) => {
    res.render('index-modern');
});

app.get('/dashboard/:id', (req, res) => {
    const simulationId = req.params.id;
    res.render('dashboard-modern', { simulationId });
});

app.get('/dashboard', (req, res) => {
    const simulationId = 'default';
    res.render('dashboard', { simulationId });
});

const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

server.listen(PORT, () => {
    logger.success(`Server running on http://localhost:${PORT}`);
});

module.exports = { io, simulations, serverStartTime };