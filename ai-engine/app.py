from flask import Flask, jsonify
import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model
import os

app = Flask(__name__)

MODEL_PATH = "climate_model.keras"
DATA_PATH = "datalake/processed/processed_weather_data.csv"
SEQ_LENGTH = 48

model = None

def load_climate_model():
    global model
    if os.path.exists(MODEL_PATH):
        try:
            model = load_model(MODEL_PATH)
            print("Model loaded successfully.")
        except Exception as e:
            print(f"Error loading model: {e}")
    else:
        print("Model file not found. Please train the model first.")

@app.route('/predict', methods=['GET'])
def predict():
    global model
    if model is None:
        load_climate_model()
        if model is None:
            return jsonify({"error": "Model not ready"}), 503

    try:
        # Load recent data
        if not os.path.exists(DATA_PATH):
            return jsonify({"error": "Data not available"}), 500
            
        df = pd.read_csv(DATA_PATH)
        data = df.drop(columns=['timestamp']).values
        
        # Get last sequence
        if len(data) < SEQ_LENGTH:
            return jsonify({"error": "Not enough data"}), 400
            
        last_sequence = data[-SEQ_LENGTH:]
        input_seq = np.array([last_sequence])
        
        # Predict
        prediction = model.predict(input_seq)
        
        # Denormalize
        # We need to replicate the input structure for inverse_transform if scaler expects specific columns
        # Assuming model output dimension matches input feature dimension
        import pickle
        if os.path.exists("scaler.pkl"):
            with open("scaler.pkl", "rb") as f:
                scaler = pickle.load(f)
            
            # Prediction is likely [1, features]
            # We construct a full dummy row if needed, but if model predicts target features directly:
            # Let's assume model predicts all 5 scaled features
            denormalized = scaler.inverse_transform(prediction)
            
            result = {
                "predicted_temperature": float(denormalized[0][0]),
                "predicted_humidity": float(denormalized[0][1]),
                "predicted_wind_speed": float(denormalized[0][3]), # Index 3 based on ETL cols
                "predicted_pressure": float(denormalized[0][2]), # Index 2
                "note": "Denormalized Prediction"
            }
        else:
             # Fallback if no scaler
            result = {
                "predicted_temperature": float(prediction[0][0]),
                "predicted_humidity": float(prediction[0][1]),
                "predicted_wind_speed": float(prediction[0][2]),
                "predicted_pressure": float(prediction[0][3]),
                "note": "Raw Normalized Prediction (Scaler missing)"
            }
            
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/alerts', methods=['GET'])
def get_alerts():
    try:
        from inference_engine import InferenceEngine
        engine = InferenceEngine()
        
        if not os.path.exists(DATA_PATH):
            return jsonify([])
            
        df = pd.read_csv(DATA_PATH)
        # Check last 24 records
        recent_data = df.tail(24).to_dict('records')
        
        active_alerts = []
        for row in recent_data:
            data_point = {
                'temperature': row['temperature'],
                'pressure': row['pressure'],
                'wind_speed': row['wind_speed']
            }
            alerts = engine.analyze_prediction(data_point)
            if alerts:
                for alert in alerts:
                    # Deduplicate or timestamp
                    active_alerts.append({
                        "type": alert,
                        "timestamp": row['timestamp'],
                        "details": f"Temp: {row['temperature']}°C, Wind: {row['wind_speed']}km/h"
                    })
        
        # Return unique alerts (latest first)
        return jsonify(list(reversed(active_alerts)))
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    load_climate_model()
    app.run(port=5001, debug=True)
