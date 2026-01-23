docker build -t weather-etl-bigdata .

docker run --rm -v "$(pwd)":/app weather-etl-bigdata
