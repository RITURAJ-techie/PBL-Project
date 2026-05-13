import pandas as pd
import numpy as np
import pickle
import os
from sklearn.linear_model import LinearRegression

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "data")
CLIMATE_PATH = os.path.join(DATA_DIR, "final_climate_dataset.csv")
CITIES_PATH = os.path.join(DATA_DIR, "coastal_cities.csv")
MODEL_PATH = os.path.join(DATA_DIR, "sea_level_model.pkl")

def get_model():
    if not os.path.exists(MODEL_PATH):
        return None
    with open(MODEL_PATH, "rb") as f:
        return pickle.load(f)

def train_and_save_model():
    if not os.path.exists(CLIMATE_PATH):
        raise FileNotFoundError("Climate dataset not found. Call generate first.")
        
    df = pd.read_csv(CLIMATE_PATH)
    
    # Required Inputs: Greenland_loss_Gt, Antarctica_loss_Gt, Temp_Anomaly_C
    X = df[['Greenland_loss_Gt', 'Antarctica_loss_Gt', 'Temp_Anomaly_C']]
    y = df['SeaLevel_mm']
    
    model = LinearRegression()
    model.fit(X, y)
    
    # Save the model
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)

def predict_sea_level():
    model = get_model()
    if not model:
        raise Exception("Model not trained yet.")
        
    df = pd.read_csv(CLIMATE_PATH)
    historical = []
    for _, row in df.tail(15).iterrows():
        historical.append({
            "year": int(row['Year']),
            "sea_level_rise": float(row['SeaLevel_mm']),
            "temp_anomaly": float(row['Temp_Anomaly_C'])
        })
        
    base_year = int(df['Year'].max())
    base_temp = float(df['Temp_Anomaly_C'].mean())
    base_gl = float(df['Greenland_loss_Gt'].mean())
    base_al = float(df['Antarctica_loss_Gt'].mean())
    
    predictions = []
    for target_year in [2030, 2040, 2050]:
        diff = target_year - base_year
        temp = base_temp + (diff * 0.02)
        gl = base_gl + (diff * 8)
        al = base_al + (diff * 5)
        
        pred_mm = model.predict([[gl, al, temp]])[0]
        
        predictions.append({
            "year": target_year,
            "predicted_sea_level_rise": round(float(pred_mm), 2),
            "temp_anomaly": round(float(temp), 2)
        })
        
    return {"historical": historical, "predictions": predictions}

def calculate_city_risks():
    if not os.path.exists(CITIES_PATH):
        return []
        
    df = pd.read_csv(CITIES_PATH)
    df.columns = df.columns.str.lower()
    
    if 'elevation' not in df.columns: df['elevation'] = 2.0
    if 'latitude' in df.columns and 'lat' not in df.columns: df['lat'] = df['latitude']
    if 'longitude' in df.columns and 'lng' not in df.columns: df['lng'] = df['longitude']
    
    model = get_model()
    
    sea_rise_m = 0.5 # Default fallback
    if model:
        pred_mm = model.predict([[500, 300, 2.0]])[0] # Assumed inputs by 2050
        sea_rise_m = max(pred_mm / 1000.0, 0.5)
        
    results = []
    for _, row in df.iterrows():
        elevation = float(row.get('elevation', 2.0))
        population = float(row.get('population', 1000000))
        
        sea_factor = sea_rise_m * 120
        elevation_factor = max(0, 1 - (elevation/20)) * 40
        population_factor = min(population/10000000, 1) * 40
        
        score = sea_factor + elevation_factor + population_factor
        
        risk_level = "LOW"
        if score > 90:
            risk_level = "HIGH"
        elif score >= 50:
            risk_level = "MODERATE"
            
        results.append({
            "name": str(row.get('city', 'Unknown')),
            "lat": float(row.get('lat', 0.0)),
            "lng": float(row.get('lng', 0.0)),
            "population": int(population),
            "elevation": float(elevation),
            "risk_score": round(score, 2),
            "risk_level": risk_level
        })
        
    return results

def get_alerts():
    cities = calculate_city_risks()
    high_risk = [c for c in cities if c['risk_level'] == 'HIGH']
    
    alerts = []
    for city in high_risk:
        msg = f"⚠ SEA LEVEL ALERT\nCity: {city['name']}\nRisk: HIGH\nAction: Coastal flood preparedness required."
        alerts.append({
            "city": city["name"],
            "risk_level": "HIGH",
            "message": msg
        })
        
    return alerts
