from pyspark.sql import SparkSession
from pyspark.sql.functions import col, to_timestamp, when
from pyspark.sql.types import DoubleType

# 1. Initialize Spark Session (Simulates a Cluster in Local Mode)
# "local[*]" uses all CPU cores to process data in parallel
spark = SparkSession.builder \
    .appName("WeatherBigDataETL") \
    .master("local[*]") \
    .getOrCreate()

# 2. Ingest Data (Simulates "Collecting Massive Data")
print("Loading data...")
raw_df = spark.read.csv("weatherHistory.csv", header=True, inferSchema=True)

# 3. Data Cleaning (The "ETL" Step)
# Convert 'Formatted Date' to actual Timestamp
# Rename columns to be code-friendly (removes spaces and parenthesis)
processed_df = raw_df.withColumn("Date", to_timestamp(col("Formatted Date"), "yyyy-MM-dd HH:mm:ss.SSS z")) \
    .withColumnRenamed("Temperature (C)", "Temperature") \
    .withColumnRenamed("Humidity", "Humidity") \
    .withColumnRenamed("Wind Speed (km/h)", "WindSpeed") \
    .withColumnRenamed("Pressure (millibars)", "Pressure") \
    .withColumnRenamed("Summary", "WeatherSummary")

# 4. Handle Missing Values & Anomalies
# Drop rows where critical data is missing
cleaned_df = processed_df.na.drop(subset=["Date", "Temperature", "Pressure"])

# Filter out obvious sensor errors (e.g., Pressure cannot be 0 in real life)
final_df = cleaned_df.filter(col("Pressure") > 0)

# 5. Store Data (Simulating a "Data Lake")
# We save as 'Parquet', which is the industry standard for Big Data storage (columnar storage)
output_path = "./weather_data_lake"
print(f"Saving processed data to Data Lake at {output_path}...")

# Mode 'overwrite' replaces old data if you run the script twice
final_df.write.mode("overwrite").parquet(output_path)

print("ETL Pipeline completed successfully!")

# Show the first few rows to verify
final_df.select("Date", "Temperature", "Humidity", "WeatherSummary").show(5)

# Stop the Spark session
spark.stop()
