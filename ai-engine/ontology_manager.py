from owlready2 import *
import os

class ClimateOntology:
    def __init__(self, ontology_path="climate_ontology.owl"):
        self.ontology_path = ontology_path
        self.onto = get_ontology("http://test.org/climate.owl")

    def create_ontology(self):
        with self.onto:
            class WeatherEvent(Thing):
                pass
            
            class ExtremeEvent(WeatherEvent):
                pass
            
            class HeatWave(ExtremeEvent):
                pass
            
            class Storm(ExtremeEvent):
                pass
                
            class ColdWave(ExtremeEvent):
                pass

            class has_temperature(DataProperty, FunctionalProperty):
                domain = [WeatherEvent]
                range = [float]
                
            class has_duration_days(DataProperty, FunctionalProperty):
                domain = [ExtremeEvent]
                range = [int]

            # SWRL Rules
            # Rule 1: High Temp -> HeatWave Risk
            # WeatherEvent(?w), has_temperature(?w, ?t), swrlb:greaterThan(?t, 35.0) -> HeatWave(?w)
            # Note: In owlready2, Imp() creates a rule. 
            # We define a rule that implies class membership.
            
            rule1 = Imp()
            w = WeatherEvent("?w")
            t = float("?t")
            rule1.set_as_rule(
                (WeatherEvent(w) ^ has_temperature(w, t) ^ greaterThan(t, 35.0)) >> HeatWave(w)
            )

            # Rule 2: Low Pressure & High Wind -> Storm
            # WeatherEvent(?w), has_pressure(?w, ?p), has_wind(?w, ?wi), lowerThan(?p, 1000), greaterThan(?wi, 40) -> Storm(?w)
            
            class has_pressure(DataProperty, FunctionalProperty):
                domain = [WeatherEvent]
                range = [float]
                
            class has_wind_speed(DataProperty, FunctionalProperty):
                domain = [WeatherEvent]
                range = [float]

            rule2 = Imp()
            p = float("?p")
            wi = float("?wi")
            rule2.set_as_rule(
                (WeatherEvent(w) ^ has_pressure(w, p) ^ has_wind_speed(w, wi) ^ 
                 lessThan(p, 1000.0) ^ greaterThan(wi, 40.0)) >> Storm(w)
            )

        print("Ontology classes and SWRL rules created.")
        # self.onto.save(file=self.ontology_path)

    def load_ontology(self):
        if os.path.exists(self.ontology_path):
            self.onto.load()
        else:
            self.create_ontology()

if __name__ == "__main__":
    co = ClimateOntology()
    co.create_ontology()
