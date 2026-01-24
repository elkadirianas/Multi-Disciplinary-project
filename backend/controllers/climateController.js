const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// ===========================================
// CONFIGURATION
// ===========================================

const DATA_PATH = path.join(__dirname, '../../datalake/raw/weather_data.csv');
const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:5001';

// Simple in-memory cache
const cache = {
    data: null,
    lastFetch: null,
    ttl: 5000 // 5 seconds cache
};

// ===========================================
// HELPER FUNCTIONS
// ===========================================

// Read CSV data with caching
const readCsvData = () => {
    return new Promise((resolve, reject) => {
        // Check cache validity
        if (cache.data && cache.lastFetch && (Date.now() - cache.lastFetch < cache.ttl)) {
            return resolve(cache.data);
        }

        const results = [];

        if (!fs.existsSync(DATA_PATH)) {
            return reject(new Error(`Data file not found at ${DATA_PATH}`));
        }

        fs.createReadStream(DATA_PATH)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => {
                // Update cache
                cache.data = results;
                cache.lastFetch = Date.now();
                resolve(results);
            })
            .on('error', (err) => reject(err));
    });
};

// Calculate statistics from data
const calculateStats = (data, field) => {
    const values = data.map(d => parseFloat(d[field])).filter(v => !isNaN(v));
    if (values.length === 0) return { min: 0, max: 0, avg: 0, stdDev: 0 };

    const min = Math.min(...values);
    const max = Math.max(...values);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;

    // Standard deviation
    const squaredDiffs = values.map(v => Math.pow(v - avg, 2));
    const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = Math.sqrt(avgSquaredDiff);

    return { min, max, avg, stdDev };
};

// Format response with metadata
const formatResponse = (data, meta = {}) => ({
    success: true,
    timestamp: new Date().toISOString(),
    count: Array.isArray(data) ? data.length : 1,
    ...meta,
    data
});

// ===========================================
// CONTROLLER METHODS
// ===========================================

/**
 * GET /api/weather/history
 * Returns historical weather data
 */
exports.getHistory = async (req, res, next) => {
    try {
        const data = await readCsvData();
        const limit = parseInt(req.query.limit) || 1000;
        const offset = parseInt(req.query.offset) || 0;

        // Apply pagination
        const paginatedData = data.slice(-limit - offset, data.length - offset || undefined);

        res.json(formatResponse(paginatedData, {
            total: data.length,
            limit,
            offset
        }));
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/weather/stats
 * Returns calculated statistics from weather data
 */
exports.getStats = async (req, res, next) => {
    try {
        const data = await readCsvData();
        if (data.length === 0) {
            return res.json(formatResponse({}));
        }

        // Calculate comprehensive stats
        const tempStats = calculateStats(data, 'temperature');
        const windStats = calculateStats(data, 'wind_speed');
        const pressureStats = calculateStats(data, 'pressure');
        const humidityStats = calculateStats(data, 'humidity');

        const stats = {
            // Primary KPIs
            maxTemp: tempStats.max.toFixed(1),
            minTemp: tempStats.min.toFixed(1),
            avgTemp: tempStats.avg.toFixed(1),
            avgWind: windStats.avg.toFixed(1),
            maxWind: windStats.max.toFixed(1),
            avgPressure: pressureStats.avg.toFixed(1),
            avgHumidity: humidityStats.avg.toFixed(1),
            totalRecords: data.length,

            // Detailed stats
            temperature: {
                min: tempStats.min.toFixed(2),
                max: tempStats.max.toFixed(2),
                avg: tempStats.avg.toFixed(2),
                stdDev: tempStats.stdDev.toFixed(2)
            },
            wind_speed: {
                min: windStats.min.toFixed(2),
                max: windStats.max.toFixed(2),
                avg: windStats.avg.toFixed(2),
                stdDev: windStats.stdDev.toFixed(2)
            },
            pressure: {
                min: pressureStats.min.toFixed(2),
                max: pressureStats.max.toFixed(2),
                avg: pressureStats.avg.toFixed(2),
                stdDev: pressureStats.stdDev.toFixed(2)
            },
            humidity: {
                min: humidityStats.min.toFixed(2),
                max: humidityStats.max.toFixed(2),
                avg: humidityStats.avg.toFixed(2),
                stdDev: humidityStats.stdDev.toFixed(2)
            },

            // Metadata
            lastUpdate: data[data.length - 1]?.timestamp || null,
            firstRecord: data[0]?.timestamp || null,
            dataRange: `${data[0]?.timestamp || 'N/A'} to ${data[data.length - 1]?.timestamp || 'N/A'}`
        };

        res.json(formatResponse(stats));
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/weather/predict
 * Fetches prediction from AI engine
 */
exports.getPrediction = async (req, res, next) => {
    try {
        const axios = require('axios');
        const response = await axios.get(`${AI_ENGINE_URL}/predict`, {
            timeout: 10000 // 10 second timeout
        });

        const prediction = {
            ...response.data,
            source: 'ai-engine',
            model: 'LSTM-v2',
            generatedAt: new Date().toISOString()
        };

        res.json(formatResponse(prediction));
    } catch (error) {
        console.warn('[WARN] AI Engine unavailable, using fallback prediction');

        // Intelligent fallback based on recent data
        try {
            const data = await readCsvData();
            const recent = data.slice(-24);
            const tempStats = calculateStats(recent, 'temperature');

            res.json(formatResponse({
                predicted_temperature: parseFloat((tempStats.avg + (Math.random() - 0.5) * 2).toFixed(1)),
                predicted_humidity: 60 + Math.random() * 10,
                predicted_wind_speed: 12 + Math.random() * 5,
                predicted_pressure: 1013 + (Math.random() - 0.5) * 10,
                confidence: 0.65,
                source: 'fallback',
                note: 'AI Engine unavailable - using statistical fallback',
                generatedAt: new Date().toISOString()
            }));
        } catch (fallbackError) {
            res.json(formatResponse({
                predicted_temperature: 25.0,
                predicted_humidity: 60,
                predicted_wind_speed: 12.5,
                predicted_pressure: 1013,
                confidence: 0.3,
                source: 'mock',
                note: 'AI Server and data unavailable - MOCK DATA',
                generatedAt: new Date().toISOString()
            }));
        }
    }
};

/**
 * GET /api/weather/alerts
 * Fetches active alerts from AI inference engine
 */
exports.getAlerts = async (req, res, next) => {
    try {
        const axios = require('axios');
        const response = await axios.get(`${AI_ENGINE_URL}/alerts`, {
            timeout: 5000
        });

        // Enrich alerts with additional metadata
        const alerts = (response.data || []).map((alert, index) => ({
            id: `alert-${Date.now()}-${index}`,
            ...alert,
            severity: determineSeverity(alert),
            source: 'inference-engine'
        }));

        res.json(formatResponse(alerts));
    } catch (error) {
        console.warn('[WARN] Alert service unavailable');
        res.json(formatResponse([]));
    }
};

// Helper to determine alert severity
const determineSeverity = (alert) => {
    const details = (alert.details || '').toLowerCase();
    if (details.includes('storm') || details.includes('critical')) return 'critical';
    if (details.includes('heatwave') || details.includes('high')) return 'warning';
    return 'info';
};

/**
 * GET /api/weather/summary
 * Returns a quick summary of current conditions
 */
exports.getSummary = async (req, res, next) => {
    try {
        const data = await readCsvData();
        const latest = data[data.length - 1] || {};

        const summary = {
            current: {
                temperature: parseFloat(latest.temperature) || 0,
                humidity: parseFloat(latest.humidity) || 0,
                wind_speed: parseFloat(latest.wind_speed) || 0,
                pressure: parseFloat(latest.pressure) || 0,
                timestamp: latest.timestamp
            },
            trend: determineTrend(data.slice(-24)),
            recordCount: data.length
        };

        res.json(formatResponse(summary));
    } catch (error) {
        next(error);
    }
};

// Helper to determine weather trend
const determineTrend = (recentData) => {
    if (recentData.length < 2) return 'stable';

    const first = parseFloat(recentData[0]?.temperature) || 0;
    const last = parseFloat(recentData[recentData.length - 1]?.temperature) || 0;
    const diff = last - first;

    if (diff > 2) return 'rising';
    if (diff < -2) return 'falling';
    return 'stable';
};
