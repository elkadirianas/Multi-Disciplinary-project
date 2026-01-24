"""
ClimateAI ETL Pipeline v2.0
Enhanced data extraction, transformation, and loading with validation and quality checks
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
import os
import pickle
import logging
from datetime import datetime

# ===========================================
# CONFIGURATION
# ===========================================

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Quality thresholds
QUALITY_THRESHOLDS = {
    'temperature': {'min': -50, 'max': 60},  # °C
    'humidity': {'min': 0, 'max': 100},  # %
    'pressure': {'min': 870, 'max': 1084},  # hPa (record lows/highs)
    'wind_speed': {'min': 0, 'max': 200},  # km/h
    'precipitation': {'min': 0, 'max': 500}  # mm
}

# ===========================================
# HELPER FUNCTIONS
# ===========================================

def validate_data(df: pd.DataFrame) -> dict:
    """Validate data against quality thresholds"""
    issues = {
        'out_of_range': {},
        'missing_values': {},
        'total_issues': 0
    }
    
    for col, thresholds in QUALITY_THRESHOLDS.items():
        if col in df.columns:
            # Check for out of range values
            out_of_range = df[
                (df[col] < thresholds['min']) | (df[col] > thresholds['max'])
            ]
            if len(out_of_range) > 0:
                issues['out_of_range'][col] = len(out_of_range)
                issues['total_issues'] += len(out_of_range)
            
            # Check for missing values
            missing = df[col].isna().sum()
            if missing > 0:
                issues['missing_values'][col] = missing
                issues['total_issues'] += missing
    
    return issues

def detect_anomalies(df: pd.DataFrame) -> pd.DataFrame:
    """Detect statistical anomalies using IQR method"""
    anomaly_flags = pd.DataFrame(index=df.index)
    
    for col in QUALITY_THRESHOLDS.keys():
        if col in df.columns:
            Q1 = df[col].quantile(0.25)
            Q3 = df[col].quantile(0.75)
            IQR = Q3 - Q1
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            
            anomaly_flags[f'{col}_anomaly'] = (
                (df[col] < lower_bound) | (df[col] > upper_bound)
            )
    
    return anomaly_flags

def calculate_quality_score(df: pd.DataFrame, issues: dict) -> float:
    """Calculate overall data quality score (0-100)"""
    total_cells = len(df) * len(df.columns)
    if total_cells == 0:
        return 0.0
    
    problematic_cells = issues['total_issues']
    quality_score = max(0, 100 - (problematic_cells / total_cells * 100))
    return round(quality_score, 2)

# ===========================================
# MAIN ETL FUNCTION
# ===========================================

def run_etl(input_path: str, output_path: str, scaler_path: str = 'scaler.pkl'):
    """
    Run the complete ETL pipeline with validation and quality checks.
    
    Args:
        input_path: Path to raw CSV data
        output_path: Path to save processed data
        scaler_path: Path to save the fitted scaler
    
    Returns:
        dict: ETL report with statistics
    """
    start_time = datetime.now()
    report = {
        'status': 'success',
        'start_time': start_time.isoformat(),
        'input_path': input_path,
        'output_path': output_path
    }
    
    logger.info("=" * 50)
    logger.info("ClimateAI ETL Pipeline v2.0")
    logger.info("=" * 50)
    
    # ===========================================
    # EXTRACT
    # ===========================================
    logger.info(f"📥 Extracting data from {input_path}...")
    
    if not os.path.exists(input_path):
        logger.error(f"❌ Input file not found: {input_path}")
        report['status'] = 'error'
        report['error'] = f"File not found: {input_path}"
        return report
    
    try:
        df = pd.read_csv(input_path)
        report['raw_records'] = len(df)
        report['raw_columns'] = list(df.columns)
        logger.info(f"   Loaded {len(df)} records with columns: {list(df.columns)}")
    except Exception as e:
        logger.error(f"❌ Failed to load data: {e}")
        report['status'] = 'error'
        report['error'] = str(e)
        return report
    
    # ===========================================
    # VALIDATE
    # ===========================================
    logger.info("🔍 Validating data quality...")
    
    issues = validate_data(df)
    quality_score = calculate_quality_score(df, issues)
    
    report['validation'] = {
        'quality_score': quality_score,
        'issues': issues
    }
    
    if issues['missing_values']:
        logger.warning(f"   Missing values found: {issues['missing_values']}")
    if issues['out_of_range']:
        logger.warning(f"   Out of range values: {issues['out_of_range']}")
    
    logger.info(f"   Quality Score: {quality_score}%")
    
    # ===========================================
    # TRANSFORM - Clean
    # ===========================================
    logger.info("🧹 Cleaning data...")
    
    # Handle missing values
    original_count = len(df)
    df = df.ffill()  # Forward fill missing values
    df = df.bfill()  # Backward fill any remaining
    
    # Remove any rows still with NaN
    df = df.dropna()
    
    rows_removed = original_count - len(df)
    if rows_removed > 0:
        logger.info(f"   Removed {rows_removed} incomplete rows")
    
    # Clip outliers to valid ranges
    for col, thresholds in QUALITY_THRESHOLDS.items():
        if col in df.columns:
            df[col] = df[col].clip(thresholds['min'], thresholds['max'])
    
    logger.info(f"   Cleaned dataset: {len(df)} records")
    
    # ===========================================
    # TRANSFORM - Detect Anomalies
    # ===========================================
    logger.info("🔎 Detecting anomalies...")
    
    anomaly_flags = detect_anomalies(df)
    total_anomalies = anomaly_flags.sum().sum()
    report['anomalies_detected'] = int(total_anomalies)
    
    logger.info(f"   Found {total_anomalies} potential anomalies (flagged for review)")
    
    # ===========================================
    # TRANSFORM - Normalize
    # ===========================================
    logger.info("⚙️ Normalizing features for ML...")
    
    cols_to_scale = ['temperature', 'humidity', 'pressure', 'wind_speed', 'precipitation']
    cols_to_scale = [col for col in cols_to_scale if col in df.columns]
    
    scaler = MinMaxScaler()
    df_scaled = df.copy()
    df_scaled[cols_to_scale] = scaler.fit_transform(df[cols_to_scale])
    
    # Save scaler
    with open(scaler_path, 'wb') as f:
        pickle.dump(scaler, f)
    
    report['scaled_columns'] = cols_to_scale
    logger.info(f"   Scaled columns: {cols_to_scale}")
    logger.info(f"   Scaler saved to {scaler_path}")
    
    # ===========================================
    # LOAD
    # ===========================================
    logger.info(f"💾 Saving processed data to {output_path}...")
    
    # Ensure output directory exists
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    df_scaled.to_csv(output_path, index=False)
    
    report['processed_records'] = len(df_scaled)
    
    # ===========================================
    # FINALIZE
    # ===========================================
    end_time = datetime.now()
    duration = (end_time - start_time).total_seconds()
    
    report['end_time'] = end_time.isoformat()
    report['duration_seconds'] = duration
    
    logger.info("")
    logger.info("=" * 50)
    logger.info("✅ ETL PIPELINE COMPLETE")
    logger.info(f"   Records processed: {report['processed_records']}")
    logger.info(f"   Quality score: {quality_score}%")
    logger.info(f"   Duration: {duration:.2f}s")
    logger.info("=" * 50)
    
    return report

# ===========================================
# ENTRY POINT
# ===========================================

if __name__ == "__main__":
    import shutil
    
    INPUT_FILE = "datalake/raw/weather_data.csv"
    OUTPUT_FILE = "datalake/processed/processed_weather_data.csv"
    
    # Ensure directories exist
    os.makedirs("datalake/raw", exist_ok=True)
    os.makedirs("datalake/processed", exist_ok=True)
    
    # Move legacy file if exists
    if os.path.exists("weather_data.csv") and not os.path.exists(INPUT_FILE):
        shutil.move("weather_data.csv", INPUT_FILE)
        logger.info(f"Moved weather_data.csv to {INPUT_FILE}")
    
    # Run ETL
    report = run_etl(INPUT_FILE, OUTPUT_FILE)
    
    # Print final report
    print("\n📊 ETL Report:")
    print(f"   Status: {report.get('status')}")
    print(f"   Records: {report.get('raw_records', 0)} → {report.get('processed_records', 0)}")
    print(f"   Quality: {report.get('validation', {}).get('quality_score', 'N/A')}%")
