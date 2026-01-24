"""
ClimateAI Inference Engine v2.0
Advanced rule-based weather alert detection with temporal logic
"""

from datetime import datetime
from typing import List, Dict, Optional

class InferenceEngine:
    """
    Rule-based inference engine for weather alert detection.
    Implements temporal logic for pattern detection (e.g., prolonged heatwaves).
    """
    
    def __init__(self):
        # ===========================================
        # CONFIGURABLE THRESHOLDS
        # ===========================================
        
        # Heatwave detection
        self.HEATWAVE_TEMP_THRESHOLD = 30.0  # °C
        self.HEATWAVE_DURATION = 3  # consecutive intervals
        
        # Cold wave detection
        self.COLDWAVE_TEMP_THRESHOLD = 5.0  # °C
        self.COLDWAVE_DURATION = 3
        
        # Storm detection
        self.STORM_WIND_THRESHOLD = 40.0  # km/h
        self.STORM_PRESSURE_THRESHOLD = 1000.0  # hPa
        
        # High wind warning
        self.HIGH_WIND_THRESHOLD = 50.0  # km/h
        
        # Humidity alerts
        self.HIGH_HUMIDITY_THRESHOLD = 90.0  # %
        self.LOW_HUMIDITY_THRESHOLD = 20.0  # % (drought risk)
        
        # Pressure change (rapid pressure drop = storm incoming)
        self.RAPID_PRESSURE_DROP = 5.0  # hPa in 3 hours
        
        # Severity levels
        self.SEVERITY_CRITICAL = "critical"
        self.SEVERITY_WARNING = "warning"
        self.SEVERITY_INFO = "info"
    
    def analyze_history(self, recent_history_list: List[Dict]) -> List[str]:
        """
        Analyze weather history and generate alerts.
        
        Args:
            recent_history_list: List of dicts with keys:
                - temperature (float)
                - pressure (float)
                - wind_speed (float)
                - humidity (float, optional)
                - timestamp (str)
        
        Returns:
            List of alert messages
        """
        if not recent_history_list:
            return []
            
        alerts = []
        current = recent_history_list[-1]
        
        # ===========================================
        # RULE 1: HEATWAVE DETECTION
        # Temperature > threshold for N consecutive intervals
        # ===========================================
        consecutive_high_temp = 0
        for data in reversed(recent_history_list):
            temp = float(data.get('temperature', 0))
            if temp > self.HEATWAVE_TEMP_THRESHOLD:
                consecutive_high_temp += 1
            else:
                break
        
        if consecutive_high_temp >= self.HEATWAVE_DURATION:
            alerts.append(
                f"🔥 HEATWAVE ALERT: Temperature exceeds {self.HEATWAVE_TEMP_THRESHOLD}°C "
                f"for {consecutive_high_temp} consecutive intervals. "
                f"Current: {current.get('temperature', 'N/A')}°C"
            )
        
        # ===========================================
        # RULE 2: COLD WAVE DETECTION
        # ===========================================
        consecutive_low_temp = 0
        for data in reversed(recent_history_list):
            temp = float(data.get('temperature', 20))
            if temp < self.COLDWAVE_TEMP_THRESHOLD:
                consecutive_low_temp += 1
            else:
                break
        
        if consecutive_low_temp >= self.COLDWAVE_DURATION:
            alerts.append(
                f"❄️ COLD WAVE ALERT: Temperature below {self.COLDWAVE_TEMP_THRESHOLD}°C "
                f"for {consecutive_low_temp} consecutive intervals. "
                f"Current: {current.get('temperature', 'N/A')}°C"
            )
        
        # ===========================================
        # RULE 3: STORM DETECTION
        # Low pressure + High wind = Storm
        # ===========================================
        current_pressure = float(current.get('pressure', 1013))
        current_wind = float(current.get('wind_speed', 0))
        
        if current_pressure < self.STORM_PRESSURE_THRESHOLD and current_wind > self.STORM_WIND_THRESHOLD:
            alerts.append(
                f"⛈️ STORM ALERT: Low pressure ({current_pressure:.1f} hPa) "
                f"combined with high winds ({current_wind:.1f} km/h). Severe weather imminent!"
            )
        
        # ===========================================
        # RULE 4: HIGH WIND WARNING
        # ===========================================
        if current_wind > self.HIGH_WIND_THRESHOLD:
            alerts.append(
                f"💨 HIGH WIND WARNING: Wind speed at {current_wind:.1f} km/h. "
                f"Exercise caution outdoors."
            )
        
        # ===========================================
        # RULE 5: RAPID PRESSURE DROP (Storm Incoming)
        # ===========================================
        if len(recent_history_list) >= 3:
            pressure_3h_ago = float(recent_history_list[-3].get('pressure', current_pressure))
            pressure_drop = pressure_3h_ago - current_pressure
            
            if pressure_drop > self.RAPID_PRESSURE_DROP:
                alerts.append(
                    f"📉 PRESSURE DROP ALERT: Rapid pressure decrease of {pressure_drop:.1f} hPa "
                    f"in the last 3 hours. Storm system approaching."
                )
        
        # ===========================================
        # RULE 6: HIGH HUMIDITY WARNING
        # ===========================================
        current_humidity = float(current.get('humidity', 50))
        
        if current_humidity > self.HIGH_HUMIDITY_THRESHOLD:
            alerts.append(
                f"💧 HIGH HUMIDITY ALERT: Humidity at {current_humidity:.0f}%. "
                f"Uncomfortable conditions and potential for dense fog."
            )
        
        # ===========================================
        # RULE 7: DROUGHT RISK (Low Humidity)
        # ===========================================
        if current_humidity < self.LOW_HUMIDITY_THRESHOLD:
            alerts.append(
                f"🏜️ LOW HUMIDITY ALERT: Humidity at {current_humidity:.0f}%. "
                f"Increased fire risk and dry conditions."
            )
        
        return alerts
    
    def get_severity(self, alert_message: str) -> str:
        """Determine severity level from alert message"""
        if "STORM" in alert_message or "HEATWAVE" in alert_message or "COLD WAVE" in alert_message:
            return self.SEVERITY_CRITICAL
        elif "WARNING" in alert_message or "PRESSURE DROP" in alert_message:
            return self.SEVERITY_WARNING
        else:
            return self.SEVERITY_INFO
    
    def get_recommendations(self, alerts: List[str]) -> List[str]:
        """Generate recommendations based on alerts"""
        recommendations = []
        
        for alert in alerts:
            if "HEATWAVE" in alert:
                recommendations.append("Stay hydrated and avoid outdoor activities during peak hours (10am-4pm)")
                recommendations.append("Check on elderly neighbors and vulnerable individuals")
            elif "COLD WAVE" in alert:
                recommendations.append("Ensure adequate heating and check pipes for freezing risk")
                recommendations.append("Dress in warm layers if going outdoors")
            elif "STORM" in alert:
                recommendations.append("Secure outdoor furniture and stay indoors if possible")
                recommendations.append("Prepare emergency supplies (flashlight, water, first aid)")
            elif "HIGH WIND" in alert:
                recommendations.append("Avoid driving high-profile vehicles")
                recommendations.append("Stay away from trees and power lines")
            elif "HUMIDITY" in alert and "LOW" in alert:
                recommendations.append("Be aware of increased fire risk - no open flames outdoors")
        
        return list(set(recommendations))  # Remove duplicates


# ===========================================
# DEMO / TESTING
# ===========================================

if __name__ == "__main__":
    engine = InferenceEngine()
    
    # Test scenarios
    print("=" * 50)
    print("ClimateAI Inference Engine - Test Suite")
    print("=" * 50)
    
    # Scenario 1: Heatwave
    print("\n📋 Test 1: Heatwave Detection")
    heatwave_data = [
        {'temperature': 32, 'pressure': 1015, 'wind_speed': 10, 'humidity': 45},
        {'temperature': 33, 'pressure': 1014, 'wind_speed': 12, 'humidity': 42},
        {'temperature': 34, 'pressure': 1013, 'wind_speed': 8, 'humidity': 40},
        {'temperature': 35, 'pressure': 1012, 'wind_speed': 15, 'humidity': 38}
    ]
    alerts = engine.analyze_history(heatwave_data)
    for alert in alerts:
        print(f"  → {alert}")
    
    # Scenario 2: Storm
    print("\n📋 Test 2: Storm Detection")
    storm_data = [
        {'temperature': 18, 'pressure': 1010, 'wind_speed': 25, 'humidity': 70},
        {'temperature': 17, 'pressure': 1005, 'wind_speed': 35, 'humidity': 75},
        {'temperature': 16, 'pressure': 998, 'wind_speed': 45, 'humidity': 85}
    ]
    alerts = engine.analyze_history(storm_data)
    for alert in alerts:
        print(f"  → {alert}")
    
    # Scenario 3: Normal conditions
    print("\n📋 Test 3: Normal Conditions")
    normal_data = [
        {'temperature': 22, 'pressure': 1013, 'wind_speed': 10, 'humidity': 55},
        {'temperature': 21, 'pressure': 1014, 'wind_speed': 12, 'humidity': 58}
    ]
    alerts = engine.analyze_history(normal_data)
    if not alerts:
        print("  ✓ No alerts - all parameters within safe thresholds")
    
    print("\n" + "=" * 50)
