from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any

from app.models.schemas import StandardResponse
from app.services.data_generator import generate_mock_datasets
from app.services.risk_engine import calculate_city_risks, train_and_save_model, get_alerts, predict_sea_level

router = APIRouter()

@router.get("/health", response_model=StandardResponse)
def health_check():
    """Health check endpoint to verify backend is accessible."""
    return StandardResponse(status="success", data={"health": "ok"}, message="Backend is healthy")

@router.post("/generate", response_model=StandardResponse)
def generate_datasets():
    """Generates mock datasets natively and triggers model training."""
    try:
        gen_result = generate_mock_datasets()
        train_and_save_model()
        return StandardResponse(status="success", message=f"{gen_result['message']} and Machine Learning model retrained successfully.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/predict-sea-level", response_model=StandardResponse)
def get_sea_level_predictions():
    """Fetches historical and future AI predictions for sea level."""
    try:
        data = predict_sea_level()
        return StandardResponse(status="success", data=data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/cities-risk", response_model=StandardResponse)
def get_cities_risk():
    """Returns dynamic risk evaluation matrix for global cities."""
    try:
        data = calculate_city_risks()
        return StandardResponse(status="success", data={"cities": data})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/alerts", response_model=StandardResponse)
def stream_alerts():
    """Generates a stream of critical risk alerts."""
    try:
        alerts = get_alerts()
        return StandardResponse(status="success", data={"alerts": alerts})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
