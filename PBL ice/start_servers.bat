@echo off
echo =======================================================
echo          CryoWatch Scientific Command Center
echo =======================================================
echo.
echo Launching Backend (FastAPI / Scikit-Learn)...
start "CryoWatch Backend" cmd /k "cd backend && call ..\.venv\Scripts\activate && pip install -r requirements.txt && uvicorn app.main:app --port 8000 --reload --host 127.0.0.1"

echo Launching Frontend (React / Vite)...
start "CryoWatch Frontend" cmd /k "cd frontend && npm run dev -- --host 127.0.0.1"

echo.
echo Both servers are booting up.
echo Please wait about 5 seconds, then open your browser to:
echo http://127.0.0.1:5173
echo.
pause
