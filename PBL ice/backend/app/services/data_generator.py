import pandas as pd
import numpy as np
import os

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "data")

def generate_mock_datasets():
    os.makedirs(DATA_DIR, exist_ok=True)
    
    # 1. Climate Dataset
    years = np.arange(1990, 2030)
    temp_anomaly = 0.3 + (years - 1990) * 0.02 + np.random.normal(0, 0.05, len(years))
    greenland_loss = 100 + (years - 1990) * 8 + np.random.normal(0, 15, len(years))
    antarctica_loss = 50 + (years - 1990) * 5 + np.random.normal(0, 10, len(years))

    sea_level_rise = (temp_anomaly * 1) + (greenland_loss * 0.01) + (antarctica_loss * 0.01) - 1
    sea_level_rise = np.cumsum(np.maximum(sea_level_rise, 0))

    climate_df = pd.DataFrame({
        'Year': years,
        'Temp_Anomaly_C': np.round(temp_anomaly, 3),
        'Greenland_loss_Gt': np.round(greenland_loss, 1),
        'Antarctica_loss_Gt': np.round(antarctica_loss, 1),
        'SeaLevel_mm': np.round(sea_level_rise, 2)
    })
    
    climate_df.to_csv(os.path.join(DATA_DIR, 'final_climate_dataset.csv'), index=False)

    # 2. Coastal Cities
    cities = [
        {"City": "Miami", "Latitude": 25.7617, "Longitude": -80.1918, "Population": 442241, "Elevation": 2},
        {"City": "New York", "Latitude": 40.7128, "Longitude": -74.0060, "Population": 8419000, "Elevation": 10},
        {"City": "New Orleans", "Latitude": 29.9511, "Longitude": -90.0715, "Population": 383997, "Elevation": -1},
        {"City": "Los Angeles", "Latitude": 34.0522, "Longitude": -118.2437, "Population": 3898747, "Elevation": 87},
        {"City": "Rio de Janeiro", "Latitude": -22.9068, "Longitude": -43.1729, "Population": 6748000, "Elevation": 11},
        {"City": "Buenos Aires", "Latitude": -34.6037, "Longitude": -58.3816, "Population": 2890151, "Elevation": 25},
        {"City": "Lima", "Latitude": -12.0464, "Longitude": -77.0428, "Population": 9751717, "Elevation": 154},
        {"City": "London", "Latitude": 51.5074, "Longitude": -0.1278, "Population": 8982000, "Elevation": 35},
        {"City": "Amsterdam", "Latitude": 52.3676, "Longitude": 4.9041, "Population": 821752, "Elevation": -2},
        {"City": "Venice", "Latitude": 45.4408, "Longitude": 12.3155, "Population": 261905, "Elevation": 1},
        {"City": "Copenhagen", "Latitude": 55.6761, "Longitude": 12.5683, "Population": 602481, "Elevation": 10},
        {"City": "Lagos", "Latitude": 6.5244, "Longitude": 3.3792, "Population": 14862000, "Elevation": 41},
        {"City": "Cape Town", "Latitude": -33.9249, "Longitude": 18.4241, "Population": 433688, "Elevation": 25},
        {"City": "Mombasa", "Latitude": -4.0435, "Longitude": 39.6682, "Population": 1208333, "Elevation": 50},
        {"City": "Jakarta", "Latitude": -6.2088, "Longitude": 106.8456, "Population": 10560000, "Elevation": 7},
        {"City": "Tokyo", "Latitude": 35.6762, "Longitude": 139.6503, "Population": 13929286, "Elevation": 40},
        {"City": "Mumbai", "Latitude": 19.0760, "Longitude": 72.8777, "Population": 20411274, "Elevation": 14},
        {"City": "Sydney", "Latitude": -33.8688, "Longitude": 151.2093, "Population": 5312163, "Elevation": 3},
        {"City": "Auckland", "Latitude": -36.8485, "Longitude": 174.7633, "Population": 1657000, "Elevation": 196}
    ]

    cities_df = pd.DataFrame(cities)
    cities_df.to_csv(os.path.join(DATA_DIR, 'coastal_cities.csv'), index=False)
    
    return {"message": f"Successfully generated {len(climate_df)} years of climate data and {len(cities)} coastal cities into backend/data/"}
