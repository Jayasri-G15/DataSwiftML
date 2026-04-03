from fastapi import APIRouter, HTTPException
from services.data_service import DataService
from services.profiling_service import ProfilingService
from utils.logger import setup_logger

router = APIRouter()
logger = setup_logger(__name__)
data_service = DataService()
profiling_service = ProfilingService()


@router.post("/{dataset_id}")
async def profile_dataset(dataset_id: str):
    meta = await data_service.get_metadata(dataset_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Dataset not found")
    logger.info(f"Profiling dataset {dataset_id}")
    result = await profiling_service.profile(meta["file_path"], meta["extension"])
    return {"dataset_id": dataset_id, "profiling": result}


@router.get("/{dataset_id}/summary")
async def get_summary(dataset_id: str):
    meta = await data_service.get_metadata(dataset_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Dataset not found")
    summary = await profiling_service.get_summary(meta["file_path"], meta["extension"])
    return {"dataset_id": dataset_id, "summary": summary}
