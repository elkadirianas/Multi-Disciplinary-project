FROM python:3.9-slim

WORKDIR /app

# Install dependencies
RUN pip install flask flask-cors tensorflow pandas numpy joblib scikit-learn

# Copy the backend code
COPY app.py .

# Expose the API port
EXPOSE 5000

# Run the Flask app
CMD ["python", "app.py"]
