import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

def generate_weather_data(start_date, end_date, freq='H'):
    date_range = pd.date_range(start=start_date, end=end_date, freq=freq)
    n = len(date_range)
    
    # Base seasonal temperature (Sine wave)
    day_of_year = date_range.dayofyear
    temperature = 15 + 10 * np.sin(2 * np.pi * day_of_year / 365) + np.random.normal(0, 2, n)
    
    # Daily fluctuation
    hour_of_day = date_range.hour
    daily_temp = 5 * np.sin(2 * np.pi * (hour_of_day - 6) / 24)
    temperature += daily_temp
    
    # Humidity (inverse to temp roughly)
    humidity = 60 + 20 * np.cos(2 * np.pi * day_of_year / 365) + np.random.normal(0, 5, n)
    humidity = np.clip(humidity, 10, 100)
    
    # Pressure
    pressure = 1013 + np.random.normal(0, 5, n)
    
    # Wind Speed
    wind_speed = np.abs(np.random.normal(10, 5, n))
    
    # Precipitation (Random sparse events)
    precipitation = np.random.exponential(scale=1, size=n)
    precipitation[precipitation < 2] = 0 # Most days dry
    
    df = pd.DataFrame({
        'timestamp': date_range,
        'temperature': temperature,
        'humidity': humidity,
        'pressure': pressure,
        'wind_speed': wind_speed,
        'precipitation': precipitation
    })
    
    return df

def inject_anomalies(df):
    # Heatwave: multiple days of T > 35
    print("Injecting Heatwaves...")
    idxs = np.random.choice(range(len(df)-72), 5) # 5 heatwaves
    for start in idxs:
        df.loc[start:start+72, 'temperature'] += 15 # 3 days high temp
        
    # Storm: Low pressure, high wind, high precip
    print("Injecting Storms...")
    idxs = np.random.choice(range(len(df)-24), 10) # 10 storms
    for start in idxs:
        df.loc[start:start+24, 'pressure'] -= 20
        df.loc[start:start+24, 'wind_speed'] += 40
        df.loc[start:start+24, 'precipitation'] += 20
        
    # Cold wave
    print("Injecting Cold Waves...")
    idxs = np.random.choice(range(len(df)-72), 3)
    for start in idxs:
        df.loc[start:start+72, 'temperature'] -= 15
        
    return df

if __name__ == "__main__":
    start_date = "2020-01-01"
    end_date = "2024-01-01"
    print(f"Generating data from {start_date} to {end_date}...")
    
    df = generate_weather_data(start_date, end_date)
    df = inject_anomalies(df)
    
    output_path = "weather_data.csv"
    df.to_csv(output_path, index=False)
    print(f"Data saved to {output_path}")
