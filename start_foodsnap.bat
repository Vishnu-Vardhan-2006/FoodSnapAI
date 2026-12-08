@echo off
echo Starting FoodSnap AI Services...

cd /d "%~dp0"

echo [1/3] Starting Python ML Service on http://127.0.0.1:5001...
start "FoodSnap ML Service" cmd /k ".venv\Scripts\python.exe foodsnap\ml\ml_service.py"

echo [2/3] Starting Backend API on http://127.0.0.1:5000...
start "FoodSnap Backend" cmd /k "cd foodsnap\backend && npm run dev"

echo [3/3] Starting Frontend on http://localhost:5173...
start "FoodSnap Frontend" cmd /k "cd foodsnap\frontend && npm run dev"

timeout /t 3 /nobreak >nul
start http://localhost:5173

echo FoodSnap started! Frontend available at: http://localhost:5173
pause
