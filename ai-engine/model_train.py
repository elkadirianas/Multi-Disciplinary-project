import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
import os
from sklearn.metrics import classification_report

def create_sequences(data, seq_length=24):
    X = []
    y = []
    for i in range(len(data) - seq_length - 24): # Predict 24h ahead
        X.append(data[i:(i + seq_length)])
        y.append(data[i + seq_length + 24]) # Predict specific target or all? Let's predict all features.
    return np.array(X), np.array(y)

def weighted_mse(y_true, y_pred):
    # Custom loss to penalize errors on extreme values more heavily
    # Assume normalized data: extremes are closer to 1.0 or 0.0
    
    # Calculate standard MSE
    mse = tf.square(y_true - y_pred)
    
    # Define weights: Higher weight for high temperatures (index 0)
    # y_true structure: [batch, features]. Feature 0 is Temp.
    temp_true = y_true[:, 0]
    
    # Weight = 1 + 5 * (temperature > 0.8) 
    # Giving 5x importance to high temps (e.g. > 0.8 scaled value)
    weights = 1.0 + 5.0 * tf.cast(temp_true > 0.8, tf.float32)
    weights = tf.expand_dims(weights, axis=-1)
    
    return tf.reduce_mean(mse * weights)

def build_model(input_shape):
    model = Sequential([
        LSTM(64, activation='relu', input_shape=input_shape, return_sequences=True),
        Dropout(0.2),
        LSTM(32, activation='relu'),
        Dense(input_shape[1]) # Predict all features
    ])
    # Use custom weighted loss
    model.compile(optimizer='adam', loss=weighted_mse, metrics=['mae'])
    return model

if __name__ == "__main__":
    print("Loading data...")
    if not os.path.exists("datalake/processed/processed_weather_data.csv"):
        print("Data not found. Please run ETL first.")
        # Fallback or exit
        exit(1)

    df = pd.read_csv("datalake/processed/processed_weather_data.csv")
    
    # Drop timestamp for training
    data = df.drop(columns=['timestamp']).values
    
    SEQ_LENGTH = 48 # 48 hours history
    print(f"Creating sequences with length {SEQ_LENGTH}...")
    X, y = create_sequences(data, SEQ_LENGTH)
    
    print(f"Training shape: X={X.shape}, y={y.shape}")
    
    model = build_model((X.shape[1], X.shape[2]))
    
    print("Training model with Weighted Loss (Focus on Extremes)...")
    history = model.fit(X, y, epochs=1, batch_size=64, validation_split=0.2) 
    
    print("Evaluating model...")
    # Custom Metrics for Extremes
    predictions = model.predict(X)
    
    # Convert to binary classification for F1/Recall on Extremes (Temp > 0.8)
    y_true_temp = y[:, 0]
    y_pred_temp = predictions[:, 0]
    
    # Threshold for extreme (assuming scaled 0-1, 0.8 is high)
    THRESHOLD = 0.8
    y_true_extreme = (y_true_temp > THRESHOLD).astype(int)
    y_pred_extreme = (y_pred_temp > THRESHOLD).astype(int)
    
    if np.sum(y_true_extreme) > 0:
        print("\n--- Extreme Event Detection Metrics (Recall/F1) ---")
        print(classification_report(y_true_extreme, y_pred_extreme, target_names=['Normal', 'Extreme']))
    else:
        print("\nNo extreme events found in validation set to evaluate.")

    model.save("climate_model.h5")
    model.save("climate_model.keras") 
    print("Model saved to climate_model.h5 and climate_model.keras")
