const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const climateRoutes = require('./routes/climateRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===========================================
// MIDDLEWARE CONFIGURATION
// ===========================================

// CORS Configuration
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request Logging Middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// Response Time Middleware
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        if (duration > 1000) {
            console.warn(`[SLOW] ${req.method} ${req.path} took ${duration}ms`);
        }
    });
    next();
});

// ===========================================
// ROUTES
// ===========================================

// Health Check Endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        service: 'climate-api',
        version: '2.0.0'
    });
});

// API Info
app.get('/', (req, res) => {
    res.json({
        message: 'ClimateAI API v2.0',
        description: 'Advanced Climate Prediction & Monitoring API',
        endpoints: {
            health: '/health',
            weather: {
                history: '/api/weather/history',
                stats: '/api/weather/stats',
                predict: '/api/weather/predict',
                alerts: '/api/weather/alerts'
            }
        },
        documentation: 'https://github.com/your-repo/climate-api'
    });
});

// Weather Routes
app.use('/api/weather', climateRoutes);

// ===========================================
// ERROR HANDLING
// ===========================================

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Endpoint ${req.method} ${req.path} does not exist`,
        availableEndpoints: ['/', '/health', '/api/weather/*']
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ERROR:`, err.stack);

    // Determine status code
    const statusCode = err.statusCode || err.status || 500;

    res.status(statusCode).json({
        error: err.name || 'Internal Server Error',
        message: process.env.NODE_ENV === 'production'
            ? 'An unexpected error occurred'
            : err.message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
        timestamp
    });
});

// ===========================================
// SERVER STARTUP
// ===========================================

app.listen(PORT, () => {
    console.log('');
    console.log('╔════════════════════════════════════════════╗');
    console.log('║     ClimateAI Backend Server v2.0          ║');
    console.log('╠════════════════════════════════════════════╣');
    console.log(`║  🚀 Server running on port ${PORT}             ║`);
    console.log(`║  📡 API: http://localhost:${PORT}              ║`);
    console.log(`║  ❤️  Health: http://localhost:${PORT}/health    ║`);
    console.log('╚════════════════════════════════════════════╝');
    console.log('');
});

module.exports = app;
