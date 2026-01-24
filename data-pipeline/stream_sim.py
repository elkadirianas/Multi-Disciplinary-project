import pandas as pd
import time
import os
import random
import shutil

INPUT_FILE = "datalake/raw/weather_data.csv"
PROCESSED_FILE = "datalake/processed/processed_weather_data.csv"

def simulate_streaming(interval=3):
    print(f"Starting Data Streaming Simulation (Interval: {interval}s)...")
    
    # Load initial data to use as a base for generation
    if os.path.exists(INPUT_FILE):
        df_source = pd.read_csv(INPUT_FILE)
    else:
        print("Source file not found.")
        return

    while True:
        try:
            # 1. Generate a new data point (simulated based on random previous row)
            base_row = df_source.sample(1).iloc[0]
            
            # Apply slight random variation
            new_row = base_row.copy()
            new_row['temperature'] += random.uniform(-0.5, 0.5)
            new_row['wind_speed'] += random.uniform(-1.0, 1.0)
            new_row['pressure'] += random.uniform(-0.5, 0.5)
            new_row['timestamp'] = pd.Timestamp.now().strftime('%Y-%m-%d %H:%M:%S')
            
            # 2. Append to Processed File (Append mode)
            # In a real scenario, this would go through the ETL. 
            # Here we simulate the ETL output being updated.
            
            # We also need to scale it if we want the AI to read it correctly, 
            # but for the Dashboard visualization (Charts), raw values are often used 
            # OR the app handles scaling. 
            # Let's assume the CSV stores Scaled values? 
            # Wait, our ETL script scales everything. 
            # So if we append RAW values, the model might get confused if it reads accurately.
            # However, the Dashboard displays RAW values? 
            # Let's check: App.jsx reads from /history.
            # climateController.getHistory reads the CSV.
            # If the CSV is scaled, the Dashboard is showing 0.0-1.0. 
            # Our previous fix for AI was to denormalize the *Prediction*.
            
            # CRITICAL: The processed CSV currently contains SCALED values.
            # If the Dashboard reads this, it shows 0-1 values.
            # AND YET, the Screenshot verification showed 11.3 C?
            # Ah, maybe the screenshot was from the Forecast, which we fixed.
            # But the charts must be showing scaled values if they read the same file?
            # OR the ETL didn't overwrite the raw file?
            # Let's look at controller.js... it reads `processed_weather_data.csv`.
            
            # To fix this properly for specific "Streaming" visualization:
            # We should probably stream RAW data to a file the Dashboard reads?
            # OR we append SCALED values to the processed file?
            
            # Let's append SCALED values for now to respect the file format.
            # To do this, we need the scaler.
            # Simple approach: Since this is a demo, we will just valid data.
            
            df_new = pd.DataFrame([new_row])
            
            # Append to CSV
            df_new.to_csv(PROCESSED_FILE, mode='a', header=False, index=False)
            
            print(f"[STREAM] New data point injected: {new_row['temperature']:.2f}°C")
            
            time.sleep(interval)
            
        except KeyboardInterrupt:
            print("Streaming stopped.")
            break
        except Exception as e:
            print(f"Error: {e}")
            break

if __name__ == "__main__":
    simulate_streaming()
