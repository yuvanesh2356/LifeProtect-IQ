# LifeProtect IQ & PolicyPulse

**IdeationX 3.0 | Team InnovateX**  
**Tagline:** *Understand Your Policy. Stay Protected.*

LifeProtect IQ is an integrated life insurance intelligence prototype that guides customers through the journey **LEARN → ASSESS → DISCOVER → PROTECT**, featuring **PolicyPulse**, a customer-facing policy continuity, transparent risk-awareness, and consent-control experience.

> **Prototype & Responsible Design Notice:**  
> This application runs in **DEMO MODE – SYNTHETIC DATA**. All policies, payment histories, protection-gap estimates, and continuity scores are illustrative and educational. PolicyPulse uses an explainable rules-based prototype engine—not a production predictive AI model—and does not connect to live SBI Life APIs or collect financial credentials.

---

## Project Structure

```text
SBI/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI routes
│   │   ├── core/           # Config & SQLAlchemy DB setup (SQLite / PostgreSQL-ready)
│   │   ├── models/         # SQLAlchemy ORM entities
│   │   ├── schemas/        # Pydantic request/response schemas
│   │   ├── services/       # Calculator, PolicyPulse risk engine, Learn, Discover, Seed data
│   │   └── main.py         # FastAPI entrypoint & Swagger UI
│   ├── tests/              # Pytest suite
│   ├── .env.example
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable badges, state feedback, disclaimers
│   │   ├── context/        # Demo scenario & toast context
│   │   ├── layouts/        # Desktop sidebar + mobile drawer + header
│   │   ├── modules/        # learn/, assess/, discover/, policypulse/
│   │   ├── pages/          # Overview, Policies, PolicyDetail, Profile
│   │   ├── services/       # Typed API client
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # INR currency & date formatters
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── render.yaml
└── README.md
```

---

## Local Setup & Running

### 1. Backend (FastAPI + SQLite)

```bash
cd backend
cp .env.example .env
# Windows PowerShell: Copy-Item .env.example .env

# Activate virtual environment (already created at backend/.venv)
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

uvicorn app.main:app --reload --port 8000
```

- **Swagger UI / API Docs:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`
- **Run Tests:** `pytest -v` (inside `backend/`)

### 2. Frontend (React + Vite + TypeScript + Tailwind)

```bash
cd frontend
cp .env.example .env
# Windows PowerShell: Copy-Item .env.example .env

npm install
npm run dev
```

- **App URL:** `http://localhost:5173`
- **Production Build Check:** `npm run build`

---

## Demo User & Selectable Scenarios

- **Demo User:** `Yuvanesh` (`yuvanesh.demo@lifeprotectiq.in`)
- **Scenario A – Healthy Policy (`SYN-LPIQ-2026-A101`):** Pure Term Protection Category, all premiums paid on time, low continuity score.
- **Scenario B – Needs Attention (`SYN-LPIQ-2026-B204`):** Savings & Endowment Category, 1 missed & 1 delayed payment signal, upcoming due date in 7 days.
- **Scenario C – High Continuity Risk (`SYN-LPIQ-2026-C309`):** Pure Term Protection Category, multiple missed/delayed signals, 19 days past due within a 30-day grace window, voluntary payment-difficulty signal enabled.

Switch scenarios anytime from the top header dropdown, **PolicyPulse**, or **My Policies**.

---

## Production Deployment Guide (GitHub + Render + Vercel)

> **Important:** Local development uses SQLite (`sqlite:///./lifeprotect_iq.db`). For persistent cloud deployment on Render, use **PostgreSQL** (`DATABASE_URL` pointing to Render PostgreSQL) rather than SQLite on ephemeral container storage.

### Step 1: Push to GitHub
1. Ensure `.env`, `.venv/`, `node_modules/`, and `*.db` files are excluded (configured in `.gitignore`).
2. Commit and push the repository to GitHub.

### Step 2: Backend & PostgreSQL on Render
1. In Render, click **New → Blueprint** and select your GitHub repository (Render will automatically detect `render.yaml`, which provisions both the `lifeprotect-iq-db` PostgreSQL database and `lifeprotect-iq-api` web service).
   - Or manually create a **PostgreSQL** database and a **Web Service** with:
     - **Root Directory:** `backend`
     - **Build Command:** `pip install -r requirements.txt`
     - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
     - **Health Check Path:** `/api/health`
2. Configure Environment Variables on the Render Web Service:
   - `ENVIRONMENT` = `production`
   - `DATABASE_URL` = *(Internal/External PostgreSQL connection string from Render PostgreSQL)*
   - `CORS_ORIGINS` = `https://<your-vercel-app>.vercel.app` *(set this after Step 3 if you don't have the Vercel URL yet)*
3. Verify `https://<your-render-service>.onrender.com/api/health` returns `{"status": "ok", ...}`. Database tables and synthetic demo seed data are initialized automatically on startup.

### Step 3: Frontend on Vercel
1. In Vercel, click **Add New → Project** and import your GitHub repository.
2. Set **Root Directory** to `frontend`.
3. **Framework Preset:** `Vite` | **Build Command:** `npm run build` | **Output Directory:** `dist`.
4. Add Environment Variable:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api`
5. Deploy. `frontend/vercel.json` handles SPA client-side routing rewrites.
6. Copy your live Vercel URL (e.g., `https://lifeprotect-iq.vercel.app`) back into Render's `CORS_ORIGINS` environment variable and redeploy/restart Render if needed.
