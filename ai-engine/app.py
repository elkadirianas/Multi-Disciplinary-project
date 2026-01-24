from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model
import os
import logging
from datetime import datetime
import pickle

# ===========================================
# APP CONFIGURATION
# ===========================================

app = Flask(__name__)
CORS(app, origins=['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5000'])

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Configuration
MODEL_PATH = "climate_model.keras"
DATA_PATH = "datalake/processed/processed_weather_data.csv"
SCALER_PATH = "scaler.pkl"
SEQ_LENGTH = 48

model = None
scaler = None

# ===========================================
# MODEL LOADING
# ===========================================

def load_climate_model():
    """Load the LSTM model and scaler"""
    global model, scaler
    
    # Load model
    if os.path.exists(MODEL_PATH):
        try:
            model = load_model(MODEL_PATH, compile=False)
            model.compile(optimizer='adam', loss='mse', metrics=['mae'])
            logger.info(f"✓ Model loaded from {MODEL_PATH}")
        except Exception as e:
            logger.error(f"✗ Error loading model: {e}")
    else:
        logger.warning(f"Model file not found at {MODEL_PATH}")
    
    # Load scaler
    if os.path.exists(SCALER_PATH):
        try:
            with open(SCALER_PATH, "rb") as f:
                scaler = pickle.load(f)
            logger.info(f"✓ Scaler loaded from {SCALER_PATH}")
        except Exception as e:
            logger.error(f"✗ Error loading scaler: {e}")

# ===========================================
# HELPER FUNCTIONS
# ===========================================

def format_response(data, success=True, message=None):
    """Format API response consistently"""
    response = {
        "success": success,
        "timestamp": datetime.now().isoformat(),
        "data": data
    }
    if message:
        response["message"] = message
    return response

def get_confidence_score(prediction, historical_variance):
    """Calculate confidence score based on prediction uncertainty"""
    # Simple confidence based on how close to historical patterns
    if historical_variance > 0:
        confidence = max(0.3, min(0.95, 1 - (historical_variance / 100)))
    else:
        confidence = 0.7
    return round(confidence, 2)

# ===========================================
# API ENDPOINTS
# ===========================================

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint for monitoring"""
    return jsonify({
        "status": "healthy",
        "service": "climate-ai-engine",
        "version": "2.0.0",
        "model_loaded": model is not None,
        "scaler_loaded": scaler is not None,
        "timestamp": datetime.now().isoformat()
    })

@app.route('/predict', methods=['GET'])
def predict():
    """Generate weather predictions using LSTM model"""
    global model, scaler
    
    if model is None:
        load_climate_model()
        if model is None:
            return jsonify(format_response(None, False, "Model not ready")), 503

    try:
        # Load recent data
        if not os.path.exists(DATA_PATH):
            return jsonify(format_response(None, False, "Data not available")), 500
            
        df = pd.read_csv(DATA_PATH)
        data = df.drop(columns=['timestamp']).values
        
        # Check data sufficiency
        if len(data) < SEQ_LENGTH:
            return jsonify(format_response(None, False, f"Insufficient data (need {SEQ_LENGTH} points)")), 400
            
        last_sequence = data[-SEQ_LENGTH:]
        input_seq = np.array([last_sequence])
        
        # Generate prediction
        prediction = model.predict(input_seq, verbose=0)
        
        # Calculate variance for confidence
        recent_temps = data[-24:, 0]
        historical_variance = np.var(recent_temps) * 100
        
        # Denormalize if scaler available
        if scaler is not None:
            denormalized = scaler.inverse_transform(prediction)
            
            result = {
                "predicted_temperature": round(float(denormalized[0][0]), 2),
                "predicted_humidity": round(float(denormalized[0][1]), 2),
                "predicted_pressure": round(float(denormalized[0][2]), 2),
                "predicted_wind_speed": round(float(denormalized[0][3]), 2),
                "predicted_precipitation": round(float(denormalized[0][4]), 2) if prediction.shape[1] > 4 else 0,
                "confidence": get_confidence_score(prediction, historical_variance),
                "horizon": "24h",
                "model_version": "LSTM-v2",
                "denormalized": True
            }
        else:
            result = {
                "predicted_temperature": round(float(prediction[0][0]) * 50, 2),  # Rough denormalization
                "predicted_humidity": round(float(prediction[0][1]) * 100, 2),
                "predicted_pressure": round(float(prediction[0][2]) * 50 + 1000, 2),
                "predicted_wind_speed": round(float(prediction[0][3]) * 50, 2),
                "confidence": 0.5,
                "horizon": "24h",
                "model_version": "LSTM-v2",
                "denormalized": False,
                "note": "Approximate denormalization (scaler missing)"
            }
            
        return jsonify(format_response(result))
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        return jsonify(format_response(None, False, str(e))), 500

@app.route('/predict/multi', methods=['GET'])
def predict_multi_horizon():
    """Generate predictions for multiple time horizons (6h, 12h, 24h)"""
    global model
    
    if model is None:
        return jsonify(format_response(None, False, "Model not ready")), 503
    
    try:
        if not os.path.exists(DATA_PATH):
            return jsonify(format_response(None, False, "Data not available")), 500
            
        df = pd.read_csv(DATA_PATH)
        data = df.drop(columns=['timestamp']).values
        
        if len(data) < SEQ_LENGTH:
            return jsonify(format_response(None, False, "Insufficient data")), 400
        
        predictions = {}
        horizons = {"6h": 6, "12h": 12, "24h": 24}
        
        for label, hours in horizons.items():
            # Use different sequence offsets for different horizons
            offset = min(hours, len(data) - SEQ_LENGTH)
            sequence = data[-(SEQ_LENGTH + offset):-offset] if offset else data[-SEQ_LENGTH:]
            input_seq = np.array([sequence])
            
            pred = model.predict(input_seq, verbose=0)
            
            if scaler:
                denorm = scaler.inverse_transform(pred)
                predictions[label] = {
                    "temperature": round(float(denorm[0][0]), 1),
                    "humidity": round(float(denorm[0][1]), 1),
                    "wind_speed": round(float(denorm[0][3]) if pred.shape[1] > 3 else 0, 1)
                }
            else:
                predictions[label] = {
                    "temperature": round(float(pred[0][0]) * 50, 1),
                    "humidity": round(float(pred[0][1]) * 100, 1),
                    "wind_speed": round(float(pred[0][2]) * 50, 1) if pred.shape[1] > 2 else 0
                }
        
        return jsonify(format_response({
            "predictions": predictions,
            "model_version": "LSTM-v2"
        }))
        
    except Exception as e:
        logger.error(f"Multi-horizon prediction error: {str(e)}")
        return jsonify(format_response(None, False, str(e))), 500

@app.route('/alerts', methods=['GET'])
def get_alerts():
    """Get active weather alerts from inference engine"""
    try:
        from inference_engine import InferenceEngine
        engine = InferenceEngine()
        
        if not os.path.exists(DATA_PATH):
            return jsonify(format_response([]))
            
        df = pd.read_csv(DATA_PATH)
        
        # Get raw (denormalized) data for alert analysis
        raw_path = "datalake/raw/weather_data.csv"
        if os.path.exists(raw_path):
            df_raw = pd.read_csv(raw_path)
            recent_data = df_raw.tail(48).to_dict('records')
        else:
            # Fallback to processed data
            recent_data = df.tail(48).to_dict('records')
        
        # Build history list for inference
        history_list = []
        for row in recent_data:
            history_list.append({
                'temperature': float(row.get('temperature', 0)),
                'pressure': float(row.get('pressure', 1013)),
                'wind_speed': float(row.get('wind_speed', 0)),
                'humidity': float(row.get('humidity', 50)),
                'timestamp': str(row.get('timestamp', ''))
            })
        
        # Get alerts from inference engine
        alert_messages = engine.analyze_history(history_list)
        
        # Format alerts with metadata
        active_alerts = []
        for i, alert_msg in enumerate(alert_messages):
            severity = "critical" if "Storm" in alert_msg else "warning"
            active_alerts.append({
                "id": f"alert-{datetime.now().strftime('%Y%m%d%H%M%S')}-{i}",
                "type": "Weather Alert",
                "severity": severity,
                "timestamp": history_list[-1]['timestamp'] if history_list else datetime.now().isoformat(),
                "details": alert_msg,
                "source": "inference-engine-v2"
            })
        
        return jsonify(format_response(active_alerts))
        
    except Exception as e:
        logger.error(f"Alerts error: {str(e)}")
        return jsonify(format_response([], True, f"Alert check completed with warning: {str(e)}"))

@app.route('/model/info', methods=['GET'])
def model_info():
    """Get information about the loaded model"""
    global model
    
    if model is None:
        return jsonify(format_response(None, False, "Model not loaded")), 503
    
    try:
        info = {
            "name": "Climate LSTM Model",
            "version": "2.0",
            "architecture": "LSTM",
            "input_shape": model.input_shape,
            "output_shape": model.output_shape,
            "total_params": model.count_params(),
            "sequence_length": SEQ_LENGTH,
            "features": ["temperature", "humidity", "pressure", "wind_speed", "precipitation"]
        }
        return jsonify(format_response(info))
    except Exception as e:
        return jsonify(format_response(None, False, str(e))), 500

# ===========================================
# STARTUP
# ===========================================

if __name__ == '__main__':
    print("")
    print("╔════════════════════════════════════════════╗")
    print("║     ClimateAI Engine v2.0                  ║")
    print("╠════════════════════════════════════════════╣")
    print("║  🧠 LSTM Neural Network Inference          ║")
    print("║  📡 Port: 5001                             ║")
    print("╚════════════════════════════════════════════╝")
    print("")
    
    load_climate_model()
    app.run(port=5001, debug=True)
