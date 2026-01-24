import pandas as pd
from sklearn.preprocessing import MinMaxScaler
import os

def run_etl(input_path, output_path):
    print(f"Starting ETL on {input_path}...")
    
    if not os.path.exists(input_path):
        print(f"Error: {input_path} not found.")
        return
    
    df = pd.read_csv(input_path)
    print(f"Loaded {len(df)} rows.")
    
    # 1. Cleaning
    # Check for missing values
    missing = df.isnull().sum()
    if missing.any():
        print("Found missing values:\n", missing)
        df.fillna(method='ffill', inplace=True)
    
    # 2. Feature Engineering / Normalization
    # We keep the original timestamp
    # Normalize numerical columns for Deep Learning
    scaler = MinMaxScaler()
    cols_to_scale = ['temperature', 'humidity', 'pressure', 'wind_speed', 'precipitation']
    
    df_scaled = df.copy()
    df_scaled[cols_to_scale] = scaler.fit_transform(df[cols_to_scale])
    
    # Save scaler for future inverse transform
    import pickle
    with open('scaler.pkl', 'wb') as f:
        pickle.dump(scaler, f)
    print("Scaler saved to scaler.pkl")
    
    # 3. Storage
    df_scaled.to_csv(output_path, index=False)
    print(f"ETL Complete. Processed data saved to {output_path}")

if __name__ == "__main__":
    INPUT_FILE = "datalake/raw/weather_data.csv"
    OUTPUT_FILE = "datalake/processed/processed_weather_data.csv"
    
    # Ensure raw file is in place (simulated moved)
    import shutil
    if os.path.exists("weather_data.csv"):
        shutil.move("weather_data.csv", INPUT_FILE)
    
    run_etl(INPUT_FILE, OUTPUT_FILE)
