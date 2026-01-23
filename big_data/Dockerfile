# Use a lightweight Python base image
FROM python:3.9-slim

# Set environment variables to prevent Python from writing pyc files to disc
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install Java (Required for PySpark) and basic utilities
# We use OpenJDK 17 which is compatible with recent Spark versions
RUN apt-get update && \
    apt-get install -y default-jdk procps && \
    apt-get clean;

# Set JAVA_HOME environment variable
ENV JAVA_HOME=/usr/lib/jvm/default-java

# Set the working directory in the container
WORKDIR /app

# Install PySpark and Pandas
RUN pip install pyspark pandas

# Copy your ETL script and the dataset into the container
# (Ensure these files exist in the folder where you run 'docker build')
COPY etl_pipeline.py .
COPY weatherHistory.csv .

# Create the output directory for the Data Lake
RUN mkdir weather_data_lake

# Command to run the ETL script
CMD ["python", "etl_pipeline.py"]
