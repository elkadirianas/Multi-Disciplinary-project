const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const DATA_PATH = path.join(__dirname, '../../datalake/raw/weather_data.csv');

// Helper to read CSV
const readCsvData = () => {
    return new Promise((resolve, reject) => {
        const results = [];
        if (fs.existsSync(DATA_PATH)) {
            fs.createReadStream(DATA_PATH)
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', () => resolve(results))
                .on('error', (err) => reject(err));
        } else {
            reject(new Error("Data file not found"));
        }
    });
};

exports.getHistory = async (req, res) => {
    try {
        const data = await readCsvData();
        // Return last 1000 records
        res.json(data.slice(-1000));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const data = await readCsvData();
        if (data.length === 0) return res.json({});

        // Calculate basic stats
        const temperatures = data.map(d => parseFloat(d.temperature));
        const winds = data.map(d => parseFloat(d.wind_speed));

        const stats = {
            maxTemp: Math.max(...temperatures).toFixed(1),
            minTemp: Math.min(...temperatures).toFixed(1),
            avgWind: (winds.reduce((a, b) => a + b, 0) / winds.length).toFixed(1),
            totalRecords: data.length,
            lastUpdate: data[data.length - 1].timestamp
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPrediction = async (req, res) => {
    try {
        const axios = require('axios');
        const response = await axios.get('http://localhost:5001/predict');
        res.json(response.data);
    } catch (error) {
        // Fallback mock if AI server is down
        res.json({
            predicted_temperature: 25.0,
            predicted_humidity: 60,
            predicted_wind_speed: 12.5,
            note: "AI Server Unavailable - MOCK DATA"
        });
    }
};

exports.getAlerts = async (req, res) => {
    try {
        const axios = require('axios');
        const response = await axios.get('http://localhost:5001/alerts');
        res.json(response.data);
    } catch (error) {
        res.json([]);
    }
};
