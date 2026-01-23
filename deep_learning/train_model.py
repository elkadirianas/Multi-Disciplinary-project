import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.utils import class_weight
from sklearn.metrics import classification_report
import joblib
import os

# --- CONFIGURATION ---
DATA_PATH = "../big_data/weather_data_lake" # Pointing to your Parquet files
LOOK_BACK = 24  # Use past 24 hours to predict the next hour
EXTREME_TEMP_THRESHOLD = 30.0  # Threshold for "Extreme Heat" (Adjustable)
MODEL_SAVE_PATH = "weather_lstm.h5"
SCALER_SAVE_PATH = "scaler.pkl"

print("1. Loading Data from Data Lake...")
# Pandas can read the folder of parquet files directly
df = pd.read_parquet(DATA_PATH)

# Sort by date is crucial for time series!
df = df.sort_values('Date')

# --- PREPROCESSING ---
print("2. Preprocessing & Feature Engineering...")

# Create the Target: 1 if Temp > Threshold (Extreme), else 0
df['is_extreme'] = (df['Temperature'] > EXTREME_TEMP_THRESHOLD).astype(int)

# Select features for input
features = ['Temperature', 'Humidity', 'Pressure']
target = 'is_extreme'

# Normalization (Crucial for LSTM)
scaler = MinMaxScaler()
df[features] = scaler.fit_transform(df[features])

# Create Sequences (Sliding Window)
def create_sequences(data, target_col, look_back):
    X, y = [], []
    # Convert dataframe to numpy array for speed
    data_array = data.values
    target_array = target_col.values
    
    for i in range(len(data) - look_back):
        X.append(data_array[i:(i + look_back)])
        y.append(target_array[i + look_back]) 
    return np.array(X), np.array(y)

X, y = create_sequences(df[features], df[target], LOOK_BACK)

# Split Train/Test (Maintain temporal order - no shuffling!)
split_idx = int(len(X) * 0.8)
X_train, X_test = X[:split_idx], X[split_idx:]
y_train, y_test = y[:split_idx], y[split_idx:]

print(f"Data shapes: X_train: {X_train.shape}, y_train: {y_train.shape}")

# --- HANDLING IMBALANCE (Rubric Requirement) ---
print("3. Calculating Class Weights (Weighted Loss)...")
# This satisfies the requirement to use "Weighted Loss" or "Oversampling"
# We calculate how rare the '1's (extremes) are.
class_weights = class_weight.compute_class_weight(
    class_weight='balanced',
    classes=np.unique(y_train),
    y=y_train
)
class_weight_dict = dict(enumerate(class_weights))
print(f"Class Weights: {class_weight_dict}")
# Logic: If Class 1 is rare, the model gets a huge penalty for missing it.

# --- MODEL DEFINITION ---
print("4. Building LSTM Model...")
model = Sequential([
    # LSTM Layer: Captures temporal dependencies
    LSTM(50, return_sequences=False, input_shape=(LOOK_BACK, len(features))),
    Dropout(0.2), # Prevents overfitting
    Dense(32, activation='relu'),
    # Output Layer: Sigmoid for binary classification (0 to 1 probability)
    Dense(1, activation='sigmoid')
])

# Compile with metrics focused on Recall (Catching the extremes)
model.compile(
    optimizer='adam', 
    loss='binary_crossentropy', 
    metrics=['accuracy', tf.keras.metrics.Recall(name='recall'), tf.keras.metrics.Precision(name='precision')]
)

# --- TRAINING ---
print("5. Training...")
history = model.fit(
    X_train, y_train,
    epochs=5,          # Keep epochs low for MVP speed
    batch_size=64,
    validation_split=0.1,
    class_weight=class_weight_dict, # CRITICAL: Applies the weighted loss
    verbose=1
)

# --- EVALUATION ---
print("6. Evaluation...")
# Predict probabilities
y_pred_prob = model.predict(X_test)
# Convert to binary (0 or 1) based on 0.5 threshold
y_pred = (y_pred_prob > 0.5).astype(int)

print("\n--- Classification Report (Rubric: Precision/Recall on Extremes) ---")
print(classification_report(y_test, y_pred, target_names=['Normal', 'Extreme']))

# --- SAVING ARTIFACTS ---
print("7. Saving Model & Scaler...")
model.save(MODEL_SAVE_PATH)
joblib.dump(scaler, SCALER_SAVE_PATH)
print(f"Model saved to {MODEL_SAVE_PATH}")
print(f"Scaler saved to {SCALER_SAVE_PATH}")
