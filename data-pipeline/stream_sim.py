"""
ClimateAI Streaming Simulator v2.0
Realistic weather data generation with seasonal patterns and extreme events
"""

import pandas as pd
import numpy as np
import time
import os
import random
import pickle
import logging
from datetime import datetime, timedelta
import math

# ===========================================
# CONFIGURATION
# ===========================================

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

INPUT_FILE = "datalake/raw/weather_data.csv"
PROCESSED_FILE = "datalake/processed/processed_weather_data.csv"
SCALER_PATH = "scaler.pkl"

# Weather patterns
SEASONAL_PATTERNS = {
    'winter': {'temp_base': 5, 'temp_var': 8, 'humidity_base': 70, 'pressure_base': 1015},
    'spring': {'temp_base': 15, 'temp_var': 10, 'humidity_base': 60, 'pressure_base': 1013},
    'summer': {'temp_base': 28, 'temp_var': 8, 'humidity_base': 50, 'pressure_base': 1010},
    'autumn': {'temp_base': 12, 'temp_var': 10, 'humidity_base': 65, 'pressure_base': 1014}
}

# Extreme event probabilities
EXTREME_EVENTS = {
    'heatwave': {'probability': 0.02, 'temp_boost': 10, 'duration': 5},
    'storm': {'probability': 0.01, 'pressure_drop': 20, 'wind_boost': 30},
    'cold_snap': {'probability': 0.015, 'temp_drop': 15, 'duration': 3}
}

# ===========================================
# HELPER FUNCTIONS
# ===========================================

def get_season(month: int) -> str:
    """Determine season from month"""
    if month in [12, 1, 2]:
        return 'winter'
    elif month in [3, 4, 5]:
        return 'spring'
    elif month in [6, 7, 8]:
        return 'summer'
    else:
        return 'autumn'

def get_diurnal_factor(hour: int) -> float:
    """Get temperature factor based on time of day"""
    # Temperature peaks around 14:00, lowest around 05:00
    return math.sin(math.pi * (hour - 5) / 12) if 5 <= hour <= 17 else -0.5

def generate_weather_point(base_row: dict, current_state: dict) -> dict:
    """Generate a realistic weather data point"""
    now = datetime.now()
    season = get_season(now.month)
    pattern = SEASONAL_PATTERNS[season]
    hour = now.hour
    
    # Base values from seasonal pattern
    temp_base = pattern['temp_base']
    humidity_base = pattern['humidity_base']
    pressure_base = pattern['pressure_base']
    
    # Apply diurnal variation
    diurnal = get_diurnal_factor(hour)
    
    # Generate new values with realistic variation
    new_row = {}
    
    # Temperature (with smooth transition from previous value)
    prev_temp = current_state.get('temperature', temp_base)
    target_temp = temp_base + diurnal * 5 + random.gauss(0, pattern['temp_var'] / 3)
    new_row['temperature'] = round(prev_temp * 0.7 + target_temp * 0.3, 2)
    
    # Humidity (inversely related to temperature somewhat)
    prev_humidity = current_state.get('humidity', humidity_base)
    target_humidity = humidity_base - diurnal * 10 + random.gauss(0, 10)
    target_humidity = max(20, min(100, target_humidity))
    new_row['humidity'] = round(prev_humidity * 0.6 + target_humidity * 0.4, 2)
    
    # Pressure (slow changes with weather patterns)
    prev_pressure = current_state.get('pressure', pressure_base)
    pressure_drift = random.gauss(0, 0.5)
    new_row['pressure'] = round(prev_pressure * 0.95 + (pressure_base + pressure_drift) * 0.05, 2)
    
    # Wind speed (more variable)
    prev_wind = current_state.get('wind_speed', 10)
    base_wind = 10 + abs(random.gauss(0, 8))
    new_row['wind_speed'] = round(max(0, prev_wind * 0.5 + base_wind * 0.5 + random.gauss(0, 3)), 2)
    
    # Precipitation (mostly zero, occasional rain)
    if random.random() < 0.15:  # 15% chance of precipitation
        new_row['precipitation'] = round(random.expovariate(0.5), 2)
    else:
        new_row['precipitation'] = 0.0
    
    # Timestamp
    new_row['timestamp'] = now.strftime('%Y-%m-%d %H:%M:%S')
    
    return new_row

def apply_extreme_event(row: dict, event_type: str) -> dict:
    """Apply extreme weather event modifications"""
    if event_type == 'heatwave':
        row['temperature'] += EXTREME_EVENTS['heatwave']['temp_boost']
        row['humidity'] = max(20, row['humidity'] - 15)
        logger.warning(f"🔥 HEATWAVE EVENT: Temperature boosted to {row['temperature']:.1f}°C")
    elif event_type == 'storm':
        row['pressure'] -= EXTREME_EVENTS['storm']['pressure_drop']
        row['wind_speed'] += EXTREME_EVENTS['storm']['wind_boost']
        row['precipitation'] = random.uniform(5, 20)
        logger.warning(f"⛈️ STORM EVENT: Pressure {row['pressure']:.1f}hPa, Wind {row['wind_speed']:.1f}km/h")
    elif event_type == 'cold_snap':
        row['temperature'] -= EXTREME_EVENTS['cold_snap']['temp_drop']
        row['humidity'] = min(95, row['humidity'] + 10)
        logger.warning(f"❄️ COLD SNAP: Temperature dropped to {row['temperature']:.1f}°C")
    
    return row

# ===========================================
# MAIN SIMULATION FUNCTION
# ===========================================

def simulate_streaming(interval: int = 3, enable_extreme_events: bool = True):
    """
    Run continuous weather data streaming simulation.
    
    Args:
        interval: Seconds between data points
        enable_extreme_events: Whether to simulate extreme weather events
    """
    print("")
    print("╔════════════════════════════════════════════╗")
    print("║   ClimateAI Streaming Simulator v2.0       ║")
    print("╠════════════════════════════════════════════╣")
    print(f"║  📡 Interval: {interval}s                           ║")
    print(f"║  🌡️ Extreme Events: {'Enabled' if enable_extreme_events else 'Disabled'}               ║")
    print("╚════════════════════════════════════════════╝")
    print("")
    
    # Initialize or load source data
    if os.path.exists(INPUT_FILE):
        df_source = pd.read_csv(INPUT_FILE)
        logger.info(f"Loaded {len(df_source)} existing records from {INPUT_FILE}")
    else:
        logger.warning(f"No source file found at {INPUT_FILE}, starting fresh")
        df_source = pd.DataFrame()
    
    # Load scaler if available
    scaler = None
    if os.path.exists(SCALER_PATH):
        with open(SCALER_PATH, "rb") as f:
            scaler = pickle.load(f)
        logger.info(f"Loaded scaler from {SCALER_PATH}")
    else:
        logger.warning("No scaler found - processed file updates will be skipped")
    
    # Initialize state
    current_state = {}
    if len(df_source) > 0:
        last_row = df_source.iloc[-1]
        current_state = {
            'temperature': float(last_row.get('temperature', 20)),
            'humidity': float(last_row.get('humidity', 50)),
            'pressure': float(last_row.get('pressure', 1013)),
            'wind_speed': float(last_row.get('wind_speed', 10))
        }
    
    # Active extreme event tracking
    active_event = None
    event_countdown = 0
    
    records_generated = 0
    start_time = datetime.now()
    
    logger.info("Starting data stream... Press Ctrl+C to stop")
    
    while True:
        try:
            # Generate new data point
            new_row = generate_weather_point(current_state, current_state)
            
            # Check for extreme events
            if enable_extreme_events and active_event is None:
                if random.random() < EXTREME_EVENTS['heatwave']['probability']:
                    active_event = 'heatwave'
                    event_countdown = EXTREME_EVENTS['heatwave']['duration']
                elif random.random() < EXTREME_EVENTS['storm']['probability']:
                    active_event = 'storm'
                    event_countdown = 3
                elif random.random() < EXTREME_EVENTS['cold_snap']['probability']:
                    active_event = 'cold_snap'
                    event_countdown = EXTREME_EVENTS['cold_snap']['duration']
            
            # Apply active extreme event
            if active_event:
                new_row = apply_extreme_event(new_row, active_event)
                event_countdown -= 1
                if event_countdown <= 0:
                    logger.info(f"✓ {active_event.upper()} event ended")
                    active_event = None
            
            # Update current state
            current_state = {k: v for k, v in new_row.items() if k != 'timestamp'}
            
            # Append to raw file
            df_new = pd.DataFrame([new_row])
            df_new.to_csv(INPUT_FILE, mode='a', header=not os.path.exists(INPUT_FILE), index=False)
            
            # Append to processed file (scaled)
            if scaler is not None:
                try:
                    cols_to_scale = ['temperature', 'humidity', 'pressure', 'wind_speed', 'precipitation']
                    cols_present = [col for col in cols_to_scale if col in new_row]
                    
                    df_to_scale = pd.DataFrame([new_row])
                    df_to_scale[cols_present] = scaler.transform(df_to_scale[cols_present])
                    df_to_scale.to_csv(PROCESSED_FILE, mode='a', header=not os.path.exists(PROCESSED_FILE), index=False)
                except Exception as e:
                    logger.debug(f"Processed file update skipped: {e}")
            
            records_generated += 1
            
            # Log progress
            status_emoji = "🔥" if active_event == 'heatwave' else "⛈️" if active_event == 'storm' else "❄️" if active_event == 'cold_snap' else "📊"
            logger.info(
                f"{status_emoji} [#{records_generated}] "
                f"T:{new_row['temperature']:.1f}°C | "
                f"H:{new_row['humidity']:.0f}% | "
                f"P:{new_row['pressure']:.1f}hPa | "
                f"W:{new_row['wind_speed']:.1f}km/h"
            )
            
            time.sleep(interval)
            
        except KeyboardInterrupt:
            print("\n")
            logger.info("=" * 50)
            logger.info("Streaming stopped by user")
            logger.info(f"Total records generated: {records_generated}")
            logger.info(f"Duration: {(datetime.now() - start_time).total_seconds():.0f}s")
            logger.info("=" * 50)
            break
        except Exception as e:
            logger.error(f"Error: {e}")
            time.sleep(interval)

# ===========================================
# ENTRY POINT
# ===========================================

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='ClimateAI Streaming Simulator')
    parser.add_argument('--interval', type=int, default=3, help='Seconds between data points')
    parser.add_argument('--no-extreme', action='store_true', help='Disable extreme weather events')
    
    args = parser.parse_args()
    
    simulate_streaming(
        interval=args.interval,
        enable_extreme_events=not args.no_extreme
    )
