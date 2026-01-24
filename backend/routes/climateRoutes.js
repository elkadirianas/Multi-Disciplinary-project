const express = require('express');
const router = express.Router();
const climateController = require('../controllers/climateController');

router.get('/history', climateController.getHistory);
router.get('/stats', climateController.getStats);
router.get('/predict', climateController.getPrediction);
router.get('/alerts', climateController.getAlerts);

module.exports = router;
