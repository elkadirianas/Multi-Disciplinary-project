#!/bin/bash
echo "[Frontend] Building React Image..."
docker build -t weather-frontend .

echo "[Frontend] Starting Nginx Container..."
# Maps port 80 in container to port 3000 on your machine
docker run --rm -p 3000:80 weather-frontend