class InferenceEngine:
    def __init__(self):
        # Thresholds defined in the ontology or requirements
        self.HEATWAVE_TEMP_THRESHOLD = 35.0
        self.HEATWAVE_DURATION = 3 # days
        self.STORM_WIND_THRESHOLD = 40.0 # km/h higher than avg
        self.STORM_PRESSURE_THRESHOLD = 1000.0 # hPa
        
    def analyze_prediction(self, formatted_data):
        """
        formatted_data: dict containing 'temperature', 'pressure', 'wind_speed'
        Returns: proper alert (str) or None
        """
        temp = formatted_data.get('temperature', 0)
        pressure = formatted_data.get('pressure', 1013)
        wind = formatted_data.get('wind_speed', 10)
        
        alerts = []
        
        # Rule 1: Heatwave (Simplified check for single point, but ideally check history)
        if temp > self.HEATWAVE_TEMP_THRESHOLD:
            alerts.append("Potential Heatwave Conditions")
            
        # Rule 2: Storm
        if pressure < self.STORM_PRESSURE_THRESHOLD and wind > self.STORM_WIND_THRESHOLD:
            alerts.append("High Storm Risk")
            
        return alerts

if __name__ == "__main__":
    engine = InferenceEngine()
    test_data = {'temperature': 38, 'pressure': 990, 'wind_speed': 50}
    print(f"Test Data: {test_data}")
    print(f"Inference: {engine.analyze_prediction(test_data)}")
