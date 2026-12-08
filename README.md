# EcoRoute AI — AI-Powered Smart Waste Collection & Multi-Vehicle Route Optimization

**Smart India Hackathon 2026** | **Problem Statement ID:** SIH26205 | **Theme:** Transportation and Logistics | **Category:** Software | **Team:** Sophrosyne

> *"Fewer unnecessary trips, lower fuel consumption, smarter waste collection."*

## Architecture
- **Frontend:** React.js + Vite + Tailwind CSS + Leaflet Interactive Maps + Recharts Analytics (`frontend/`)
- **Backend:** Python + FastAPI + SQLAlchemy (SQLite / PostgreSQL via `DATABASE_URL`) + WebSockets (`backend/`)
- **AI Optimization Engine:** Multi-constraint Smart Vehicle Assignment (location, vehicle type compatibility, max capacity, current load, committed stops, priority, traffic) + Priority/Traffic-Weighted CVRP/DVRP Route Optimization with 2-Opt refinement (`backend/app/ai_optimizer.py`).

## Demo Accounts
| Role | Username / Email | Password |
| :--- | :--- | :--- |
| Administrator | `admin` / `admin@ecoroute.in` | `admin123` |
| Household / Business | `citizen` / `citizen@ecoroute.in` | `citizen123` |
| Collection Driver | `driver1` / `driver1@ecoroute.in` | `driver123` |
| Municipal Collection Team | `team` / `team@ecoroute.in` | `team123` |

## Running Locally
### Backend (FastAPI on port 8000)
```powershell
cd backend
.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000
```

### Frontend (Vite on port 5173)
```powershell
cd frontend
npm.cmd run dev
```

*Note: Live GPS feeds, traffic congestion multipliers, and ultrasonic IoT smart-bin pings are simulated via backend telemetry services for prototype demonstration.*
