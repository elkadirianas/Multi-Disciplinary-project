#!/bin/bash

# Stop execution if any command fails
set -e

echo "========================================"
echo "   Weather Prediction - Deep Learning   "
echo "========================================"

# 1. Build the Docker Image
echo "[1/2] Building Docker Image..."
docker build -t weather-dl-model .

# 2. Run the Container
# We mount the PARENT directory ("$(pwd)/..") to /workspace
# This allows the script to access ../big_data/weather_data_lake
echo "[2/2] Running Training Job..."
echo "      (Mounting project root to access Data Lake)"

# Explanation of flags:
# -v "$(pwd)/..":/workspace  -> Mounts the project root (one level up) to /workspace
# -w /workspace/deep_learning -> Sets the container to start inside the deep_learning folder
docker run --rm \
    -v "$(pwd)/..":/workspace \
    -w /workspace/deep_learning \
    weather-dl-model

echo "========================================"
echo "   SUCCESS: Model trained and saved.    "
echo "========================================"
