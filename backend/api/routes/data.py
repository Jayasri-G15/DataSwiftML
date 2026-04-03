import os
import uuid
import json
from fastapi import APIRouter, UploadFile, File, HTTPException
import aiofiles

from config import settings
from api.schemas.data import DatasetMeta, DataPreview
from services.data_service import DataService
from utils.logger import setup_logger
from utils.validators import validate_file_extension, validate_file_size

router = APIRouter()
logger = setup_logger(__name__)
data_service = DataService()
CHUNK_SIZE = 1024 * 1024


@router.post("/upload", response_model=DatasetMeta, status_code=201)
async def upload_file(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required")

    suffix = os.path.splitext(file.filename)[1].lower()
    if not validate_file_extension(file.filename, settings.ALLOWED_EXTENSIONS):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format. Allowed: {settings.ALLOWED_EXTENSIONS}",
        )

    dataset_id = str(uuid.uuid4())
    file_path = os.path.join(settings.UPLOAD_DIR, f"{dataset_id}{suffix}")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    size_bytes = 0
    try:
        async with aiofiles.open(file_path, "wb") as out_file:
            while True:
                chunk = await file.read(CHUNK_SIZE)
                if not chunk:
                    break
                size_bytes += len(chunk)
                if not validate_file_size(size_bytes, settings.MAX_FILE_SIZE):
                    max_mb = settings.MAX_FILE_SIZE // (1024 * 1024)
                    raise HTTPException(status_code=400, detail=f"File too large. Maximum {max_mb}MB.")
                await out_file.write(chunk)
    except HTTPException:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise
    except Exception as exc:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(exc)}")
    finally:
        await file.close()

    validation = await data_service.validate_dataset(file_path, suffix)
    if not validation["valid"]:
        os.remove(file_path)
        raise HTTPException(status_code=422, detail=validation["errors"])

    meta = {
        "dataset_id": dataset_id,
        "filename": file.filename,
        "file_path": file_path,
        "size_bytes": size_bytes,
        "extension": suffix,
        "rows": validation["rows"],
        "columns": validation["columns"],
        "column_names": validation["column_names"],
        "warnings": validation.get("warnings", []),
    }
    meta_path = os.path.join(settings.UPLOAD_DIR, f"{dataset_id}.json")
    async with aiofiles.open(meta_path, "w") as f:
        await f.write(json.dumps(meta))

    logger.info(f"Uploaded dataset {dataset_id}: {file.filename}")
    return meta


@router.get("/{dataset_id}/preview", response_model=DataPreview)
async def preview_dataset(dataset_id: str, rows: int = 50):
    meta = await data_service.get_metadata(dataset_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Dataset not found")
    preview = await data_service.get_preview(meta["file_path"], meta["extension"], rows)
    return {"dataset_id": dataset_id, "preview": preview, "total_rows": meta["rows"]}


@router.get("/{dataset_id}/info")
async def dataset_info(dataset_id: str):
    meta = await data_service.get_metadata(dataset_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return meta


@router.delete("/{dataset_id}")
async def delete_dataset(dataset_id: str):
    result = await data_service.delete_dataset(dataset_id)
    if not result:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {"message": "Dataset deleted successfully"}
