# DataSwiftML 🚀

> **AI-powered AutoML platform** — Upload a CSV, get trained models, SHAP explanations, and AI-generated insights in minutes.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?style=flat-square&logo=fastapi)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Features

| Feature | Details |
|---|---|
| **AutoML** | 11+ models: LR, SVM, KNN, DT, RF, GB, XGBoost, LightGBM, CatBoost, AdaBoost + TPOT |
| **AI Insights** | OpenAI-powered dataset & model analysis with rule-based fallback |
| **SHAP Explainability** | Feature importance, TreeExplainer / LinearExplainer |
| **Data Profiling** | Missing values, correlations, distributions, outliers (IQR) |
| **Formats** | CSV, Excel (.xlsx), JSON, Parquet |
| **Large Datasets** | Dask support for files > 10 MB |
| **Download** | Best model `.pkl`, TPOT pipeline `.py`, reports `.json` |
| **Dark / Light Mode** | Full theme support with CSS custom properties |
| **ChatBot** | Floating ML assistant with OpenAI or rule-based fallback |

---

## 🗂️ Project Structure

```
DataswiftML/
├── backend/            # FastAPI application
│   ├── api/routes/     # health, data, profiling, models, ai, feedback
│   ├── services/       # ml_service, ai_service, data_service, profiling_service
│   └── config.py       # Pydantic Settings
├── frontend/           # Next.js 14 App Router
│   ├── app/            # pages: /, /dashboard, /upload, /profiling, /ml, /download, /about, /feedback
│   ├── components/     # FileUpload, ProfilingCharts, MLResults, ChatBot, …
│   └── lib/            # api.ts, hooks.ts (Zustand), types.ts
├── ml_engine/          # Reusable trainer + evaluator + SHAP explainer
├── ai_engine/          # Insights generator + ChatBot
├── data_engine/        # Multi-format loader + processor (Dask)
├── shared/             # Constants shared across Python packages
├── models/             # Saved .pkl artifacts (git-ignored)
├── reports/            # JSON reports (git-ignored)
└── uploads/            # Uploaded datasets (git-ignored)
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- (Optional) Redis for Celery background tasks

### 1. Clone & configure
```bash
git clone https://github.com/your-org/DataswiftML.git
cd DataswiftML
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY (optional — rule-based fallback works without it)
```

### 2. Start the backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Start the frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
# Open http://localhost:3000
```

### 4. Docker (full stack)
```bash
docker compose up --build
# Backend: http://localhost:8000
# Frontend: http://localhost:3000
# API docs: http://localhost:8000/api/docs
```

---

## 🌐 Free Hosting (Recommended)

This repo is configured for a free-tier setup:
- **Backend:** Render (free web service)
- **Frontend:** Vercel (free hobby tier)

### 1. Deploy backend to Render

1. Push this repo to GitHub.
2. In Render, choose **New +** → **Blueprint** and select this repo.
3. Render will detect `render.yaml` and create `dataswiftml-backend`.
4. Set secret env vars in Render:
	- `SMTP_USERNAME`
	- `SMTP_PASSWORD` (Gmail app password)
	- `SMTP_FROM_EMAIL`
	- Optional: `OPENAI_API_KEY` or `COPILOT_API_KEY`
5. Deploy and copy your backend URL, e.g. `https://your-backend.onrender.com`.

### 2. Deploy frontend to Vercel

1. In Vercel, import the same GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add environment variables:
	- `BACKEND_INTERNAL_URL=https://your-backend.onrender.com`
	- `NEXT_PUBLIC_APP_URL=https://your-app.vercel.app`
4. Deploy.

### 3. Final CORS check

In Render backend env vars, ensure:
- `FRONTEND_URL=https://your-app.vercel.app`
- `ALLOWED_ORIGIN_REGEX=https://.*\.vercel\.app`

Then redeploy backend once.

### Notes for free tiers

- Render free instances may sleep after inactivity (first request can be slow).
- File-based artifacts (`uploads/`, `models/`, `reports/`) are ephemeral on free dynos.
- For persistent storage, switch to paid disk/object storage later.

---

## 🔌 API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/data/upload` | Upload dataset |
| `GET` | `/api/data/{id}/info` | Dataset metadata |
| `POST` | `/api/profiling/{id}` | Run profiling |
| `POST` | `/api/models/train` | Start training job |
| `GET` | `/api/models/{job_id}/status` | Poll job status |
| `GET` | `/api/models/{job_id}/results` | Get results |
| `GET` | `/api/ai/{dataset_id}/insights` | AI dataset insights |
| `POST` | `/api/ai/chat` | Chat with ML assistant |
| `GET` | `/api/health` | Health check |

Interactive docs at **http://localhost:8000/api/docs**

---

## 🛠️ Tech Stack

**Frontend:** Next.js 14 · TypeScript · Tailwind CSS · Framer Motion · Recharts · Zustand · Radix UI  
**Backend:** FastAPI · Python · Pydantic v2 · Uvicorn · Aiofiles  
**ML:** Scikit-learn · XGBoost · LightGBM · CatBoost · TPOT · SHAP · Joblib  
**Data:** Pandas · Dask · PyArrow · OpenPyXL  
**AI:** OpenAI gpt-4o-mini · LangChain · Rule-based fallback  
**Infra:** Docker · Redis · GitHub Actions (CI/CD ready)

---

## 📄 License

MIT © DataSwiftML
