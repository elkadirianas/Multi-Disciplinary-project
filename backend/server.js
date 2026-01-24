const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const climateRoutes = require('./routes/climateRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/weather', climateRoutes);

app.get('/', (req, res) => {
    res.send({ message: 'API Climate Prediction Running (MVC)' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        message: err.message
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
