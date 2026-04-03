import uuid
import os
import json
from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse

from config import settings
from services.data_service import DataService
from services.ml_service import MLService
from services.ai_service import AIService
from api.schemas.ml import TrainRequest, JobStatus
from utils.logger import setup_logger

router = APIRouter()
logger = setup_logger(__name__)
data_service = DataService()
ml_service = MLService()
ai_service = AIService()

# In-memory job store; also persisted to disk per job
_jobs: dict = {}


def _job_path(job_id: str) -> str:
    return os.path.join(settings.REPORTS_DIR, f"job_{job_id}.json")


def _persist(job_id: str, state: dict) -> None:
    try:
        os.makedirs(settings.REPORTS_DIR, exist_ok=True)
        with open(_job_path(job_id), "w") as f:
            json.dump(state, f, default=str)
    except Exception as exc:
        logger.warning(f"Failed to persist job {job_id}: {exc}")


def _load_job(job_id: str) -> dict | None:
    path = _job_path(job_id)
    if not os.path.exists(path):
        return None
    try:
        with open(path) as f:
            state = json.load(f)
        _jobs[job_id] = state  # warm up memory cache
        return state
    except Exception:
        return None


def _get_job(job_id: str) -> dict | None:
    return _jobs.get(job_id) or _load_job(job_id)


# ── Routes ────────────────────────────────────────────────────────────

@router.post("/train", status_code=202)
async def train_models(request: TrainRequest, background_tasks: BackgroundTasks):
    """Queue a training job. Poll /{job_id}/status for progress."""
    meta = await data_service.get_metadata(request.dataset_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Dataset not found")

    # Pre-flight column validation
    if request.target_column not in meta["column_names"]:
        raise HTTPException(
            status_code=422,
            detail=f"Target column '{request.target_column}' not in dataset. "
                   f"Available: {meta['column_names']}",
        )
    if request.feature_columns:
        bad = [c for c in request.feature_columns if c not in meta["column_names"]]
        if bad:
            raise HTTPException(status_code=422, detail=f"Unknown feature columns: {bad}")
        if request.target_column in request.feature_columns:
            raise HTTPException(status_code=422, detail="target_column must not appear in feature_columns")

    job_id = str(uuid.uuid4())
    initial = {"status": "queued", "progress": 0, "results": None, "error": None}
    _jobs[job_id] = initial
    _persist(job_id, initial)

    background_tasks.add_task(_run_training, job_id, meta["file_path"], meta["extension"], request)
    return {"job_id": job_id, "status": "queued", "message": "Training queued"}


async def _run_training(job_id: str, file_path: str, extension: str, request: TrainRequest):
    _jobs[job_id]["status"] = "running"

    def update_progress(pct: int) -> None:
        if job_id in _jobs:
            _jobs[job_id]["progress"] = pct

    try:
        results = await ml_service.train(
            file_path=file_path,
            extension=extension,
            target_column=request.target_column,
            feature_columns=request.feature_columns,
            task_type=request.task_type,
            models=request.models,
            test_size=request.test_size,
            run_tpot=request.run_tpot,
            job_id=job_id,
            progress_cb=update_progress,
        )

        # Generate AI-backed report summary (Copilot/OpenAI based on configuration)
        try:
            model_insights = await ai_service.generate_model_insights(results)
            results["ai_insights"] = model_insights
            results["ai_report"] = model_insights.get("ai_narrative") or model_insights.get("model_summary", "")
        except Exception as insight_exc:
            logger.warning(f"Job {job_id}: AI report generation failed: {insight_exc}")

        state = {"status": "completed", "progress": 100, "results": results, "error": None}
        _jobs[job_id] = state
        _persist(job_id, state)
        logger.info(f"Job {job_id} completed — best model: {results['best_model']}")
    except Exception as exc:
        logger.error(f"Job {job_id} failed: {exc}")
        state = {"status": "failed", "progress": 0, "results": None, "error": str(exc)}
        _jobs[job_id] = state
        _persist(job_id, state)


@router.get("/{job_id}/status", response_model=JobStatus)
async def get_job_status(job_id: str):
    job = _get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"job_id": job_id, "status": job["status"], "progress": job["progress"]}


@router.get("/{job_id}/results")
async def get_results(job_id: str):
    job = _get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] in ("queued", "running"):
        return {"job_id": job_id, "status": job["status"], "progress": job["progress"]}
    if job["status"] == "failed":
        raise HTTPException(status_code=500, detail=job["error"])
    return {"job_id": job_id, "status": "completed", "results": job["results"]}


@router.get("/{job_id}/download/{artifact}")
async def download_artifact(job_id: str, artifact: str):
    _ALLOWED = {"best_model.pkl", "tpot_pipeline.py"}
    if artifact not in _ALLOWED:
        raise HTTPException(status_code=400, detail=f"Invalid artifact. Allowed: {sorted(_ALLOWED)}")
    job = _get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] != "completed":
        raise HTTPException(status_code=400, detail="Job not yet completed")
    artifact_path = (job.get("results") or {}).get("artifacts", {}).get(artifact)
    if not artifact_path or not os.path.exists(artifact_path):
        raise HTTPException(status_code=404, detail=f"Artifact '{artifact}' not available")
    return FileResponse(artifact_path, filename=artifact, media_type="application/octet-stream")
