#!/bin/bash
echo "[Backend] Building Image..."
docker build -t weather-backend .

echo "[Backend] Starting Server..."
# We mount the parent directory to access ../deep_learning/weather_lstm.h5
docker run --rm -p 5000:5000 \
    -v "$(pwd)/..":/workspace \
    -w /workspace/backend \
    weather-backend
