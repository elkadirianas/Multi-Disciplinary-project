# Use Python 3.9 (Stable for TensorFlow)
FROM python:3.9-slim

# Prevent Python from writing pyc files and buffering stdout
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set working directory inside the container
WORKDIR /app

# Install system dependencies (required for some ML libraries)
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install the Deep Learning stack
# Including 'pyarrow' and 'fastparquet' to read the Data Lake
RUN pip install --no-cache-dir \
    pandas \
    numpy \
    tensorflow \
    scikit-learn \
    joblib \
    pyarrow \
    fastparquet

# Copy the training script into the container
COPY train_model.py .

# Default command to run the training
CMD ["python", "train_model.py"]
