import numpy as np
import pandas as pd
import tensorflow as tf
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)  # Allow Frontend to communicate with this Backend

# --- PORTS & PATHS ---
# We use relative paths to reach the artifacts created in previous steps
MODEL_PATH = "../deep_learning/weather_lstm.h5"
SCALER_PATH = "../deep_learning/scaler.pkl"

print("Loading Model and Scaler...")
# Load the LSTM Model
model = tf.keras.models.load_model(MODEL_PATH)
# Load the Scaler (Crucial to normalize input data exactly like training data)
scaler = joblib.load(SCALER_PATH)

# --- KNOWLEDGE ENGINEERING MODULE (Rubric Requirement) ---
# [cite: 27] Ontology: Defining concepts and relationships
ONTOLOGY = {
    "HEATWAVE": {
        "description": "Période de chaleur intense",
        "risk_level": "High",
        "action": "Hydratation, éviter le soleil"
    },
    "STORM_RISK": {
        "description": "Conditions propices aux orages",
        "risk_level": "Medium",
        "action": "Sécuriser les objets extérieurs"
    },
    "NORMAL": {
        "description": "Conditions météo standard",
        "risk_level": "Low",
        "action": "Aucune"
    }
}

# [cite: 28, 29] Inference Engine: Rules to infer alerts
def apply_knowledge_rules(temp, humidity, dl_prediction_prob):
    """
    Combines Deep Learning probability with Fuzzy/Crisp Logic rules.
    """
    alert_type = "NORMAL"
    reasoning = []

    # Rule 1: Deep Learning Priority (If LSTM says > 50% risk)
    if dl_prediction_prob > 0.5:
        reasoning.append("Modèle LSTM détecte une anomalie (Prob: {:.2f})".format(dl_prediction_prob))
        
        # Refine the anomaly type using logic rules
        if temp > 30:
            alert_type = "HEATWAVE"
            reasoning.append(f"Règle active: Temp ({temp}°C) > 30°C -> Canicule")
        elif humidity > 80:
            alert_type = "STORM_RISK"
            reasoning.append(f"Règle active: Humidité ({humidity}%) > 80% -> Orage")
    
    # Rule 2: Fail-safe Logical Rules (even if DL misses it)
    elif temp > 35:
         alert_type = "HEATWAVE"
         reasoning.append("Règle critique: Temp > 35°C (Override DL)")

    # Retrieve knowledge from Ontology
    knowledge_info = ONTOLOGY.get(alert_type, ONTOLOGY["NORMAL"])
    
    return {
        "alert_type": alert_type,
        "description": knowledge_info["description"],
        "action": knowledge_info["action"],
        "reasoning": reasoning
    }

# --- API ENDPOINTS ---

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        # Expecting JSON like: {"temperature": 32, "humidity": 0.45, "pressure": 1012}
        
        # 1. Prepare Features
        features = np.array([[data['temperature'], data['humidity'], data['pressure']]])
        
        # 2. Scale Features
        scaled_features = scaler.transform(features)
        
        # 3. Create Sequence (Replicating last known state for MVP simplicity)
        # LSTM expects (1, 24, 3). We repeat the single input 24 times to simulate a sequence.
        # In a real app, you'd send 24 hours of history.
        sequence = np.repeat(scaled_features[np.newaxis, :, :], 24, axis=1)
        
        # 4. Deep Learning Prediction
        prediction_prob = float(model.predict(sequence)[0][0])
        
        # 5. Apply Knowledge Engineering
        knowledge_result = apply_knowledge_rules(data['temperature'], data['humidity'] * 100, prediction_prob)
        
        response = {
            "dl_probability": prediction_prob,
            "is_extreme": prediction_prob > 0.5,
            "knowledge_analysis": knowledge_result
        }
        
        return jsonify(response)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "Backend operational", "model_loaded": True})

if __name__ == '__main__':
    # Run on 0.0.0.0 to be accessible inside Docker
    app.run(host='0.0.0.0', port=5000)
