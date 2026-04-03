from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Any


class DatasetMeta(BaseModel):
    dataset_id: str
    filename: str
    file_path: str
    size_bytes: int
    extension: str
    rows: int
    columns: int
    column_names: List[str]
    warnings: Optional[List[str]] = None


class DataPreview(BaseModel):
    dataset_id: str
    preview: List[Dict[str, Any]]
    total_rows: int


class ValidationResult(BaseModel):
    valid: bool
    rows: Optional[int] = None
    columns: Optional[int] = None
    column_names: Optional[List[str]] = None
    errors: Optional[List[str]] = None
    warnings: Optional[List[str]] = None


class ChatMessage(BaseModel):
    role: str
    content: str

    @field_validator("role")
    @classmethod
    def role_must_be_safe(cls, v: str) -> str:
        if v not in {"user", "assistant"}:
            raise ValueError("role must be 'user' or 'assistant'")
        return v


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    dataset_id: Optional[str] = None
    job_id: Optional[str] = None
    history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    response: str
