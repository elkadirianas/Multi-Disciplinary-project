const express = require('express');
const router = express.Router();
const climateController = require('../controllers/climateController');

// History endpoint - returns historical weather data
router.get('/history', climateController.getHistory);

// Statistics endpoint - returns calculated stats
router.get('/stats', climateController.getStats);

// Prediction endpoint - fetches AI predictions
router.get('/predict', climateController.getPrediction);

// Alerts endpoint - fetches active system alerts
router.get('/alerts', climateController.getAlerts);

// Summary endpoint - quick overview of current conditions
router.get('/summary', climateController.getSummary);

module.exports = router;
