from fastapi import APIRouter, HTTPException

from services.data_service import DataService
from services.ai_service import AIService
from api.schemas.data import ChatRequest, ChatResponse
from utils.logger import setup_logger

router = APIRouter()
logger = setup_logger(__name__)
data_service = DataService()
ai_service = AIService()


@router.get("/{dataset_id}/insights")
async def get_dataset_insights(dataset_id: str):
    meta = await data_service.get_metadata(dataset_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Dataset not found")
    insights = await ai_service.generate_dataset_insights(meta["file_path"], meta["extension"])
    return {"dataset_id": dataset_id, "insights": insights}


@router.get("/{job_id}/model-insights")
async def get_model_insights(job_id: str):
    from api.routes.models import _get_job  # imported here to avoid circular import at module load
    job = _get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] != "completed":
        raise HTTPException(status_code=400, detail="Training not yet completed")
    insights = await ai_service.generate_model_insights(job["results"])
    return {"job_id": job_id, "insights": insights}


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    history = [{"role": m.role, "content": m.content} for m in (request.history or [])]
    response = await ai_service.chat(
        message=request.message,
        history=history,
        dataset_id=request.dataset_id,
        job_id=request.job_id,
    )
    return {"response": response}
