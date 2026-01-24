import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
import pickle

def create_sequences(data, seq_length=24):
    X = []
    y = []
    for i in range(len(data) - seq_length - 24): # Predict 24h ahead
        X.append(data[i:(i + seq_length)])
        y.append(data[i + seq_length + 24]) # Predict specific target or all? Let's predict all features.
    return np.array(X), np.array(y)

def build_model(input_shape):
    model = Sequential([
        LSTM(64, activation='relu', input_shape=input_shape, return_sequences=True),
        Dropout(0.2),
        LSTM(32, activation='relu'),
        Dense(input_shape[1]) # Predict all features
    ])
    model.compile(optimizer='adam', loss='mse')
    return model

if __name__ == "__main__":
    print("Loading data...")
    df = pd.read_csv("datalake/processed/processed_weather_data.csv")
    
    # Drop timestamp for training
    data = df.drop(columns=['timestamp']).values
    
    SEQ_LENGTH = 48 # 48 hours history
    print(f"Creating sequences with length {SEQ_LENGTH}...")
    X, y = create_sequences(data, SEQ_LENGTH)
    
    print(f"Training shape: X={X.shape}, y={y.shape}")
    
    model = build_model((X.shape[1], X.shape[2]))
    
    print("Training model...")
    history = model.fit(X, y, epochs=10, batch_size=64, validation_split=0.2) # Increased epochs
    
    # Evaluation
    print("Evaluating model...")
    loss = model.evaluate(X, y)
    print(f"Final Loss (MSE): {loss}")
    
    model.save("climate_model.h5")
    model.save("climate_model.keras") # Save in new format too
    print("Model saved to climate_model.h5 and climate_model.keras")
