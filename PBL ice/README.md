# CryoWatch Project

CryoWatch is a high-performance web platform that integrates a full machine learning (ML) pipeline—specifically a Scikit-Learn predictive model—linked with robust big data simulation models. The goal is to aggressively aggregate critical parameters like global Greenland/Antarctica ice sheet volume decrements against standardized atmospheric temperature anomalies to reliably extrapolate precise, meter-scale sea-level rise figures for 2050, overlaying the results interactively on a map mapping major coastal cities.

## Architecture

*   **Backend:** Python 3 + FastAPI. Structured systematically using specialized service modules (`data_generator`, `risk_engine`).
*   **Machine Learning Model:** Standard Scikit-Learn `LinearRegression` engine retrained dynamically whenever new mock data is initialized.
*   **Frontend:** Vite + React + Axios. Uses dynamic conditional geographical rendering layers utilizing Leaflet map topologies.

## Setup Instructions

1. Ensure you have Python 3 installed.
2. Ensure you have Node.js and npm installed for the frontend components.
3. This project uses a built-in virtual environment (`.venv`) at the root or within the backend, managed centrally by the boot script.

## Running the Application

To instantiate both the FastAPI backend and the React frontend simultaneously:

Run from the root directory (`D:\PBL ice`):

```powershell
.\start_servers.bat
```

Once running, navigate your standard web browser to `http://127.0.0.1:5173`. Make sure you click "Compile ML Engine" at least once initially if your `data` directory misses datasets.

## API Endpoints

The backend supports structured JSON definitions encapsulated inside `{"status": "success", "data": ...}`.

*   `GET /health` Retrieves API node availability.
*   `POST /generate` Randomly synthesizes coastal/climate databases into `/data` and executes the immediate retraining of the ML pipeline `.pkl`.
*   `GET /predict-sea-level` Executes future 2030, 2040, and 2050 predictions using the current memory pipeline.
*   `GET /cities-risk` Sweeps through global geography sets grading physical exposure indexes dynamically.
*   `GET /alerts` Captures high-threat triggers specifically designed for extreme thresholds (>90).
