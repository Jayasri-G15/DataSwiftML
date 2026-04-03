from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Any, Literal


class TrainRequest(BaseModel):
    dataset_id: str
    target_column: str
    feature_columns: Optional[List[str]] = None
    task_type: Optional[Literal["classification", "regression"]] = None
    models: Optional[List[str]] = None
    test_size: float = Field(default=0.2, ge=0.05, le=0.5)
    run_tpot: bool = False

    @field_validator("test_size")
    @classmethod
    def check_test_size(cls, v: float) -> float:
        if not (0.05 <= v <= 0.5):
            raise ValueError("test_size must be between 0.05 and 0.5")
        return v


class ModelResult(BaseModel):
    model_name: str
    accuracy: Optional[float] = None
    precision: Optional[float] = None
    recall: Optional[float] = None
    f1_score: Optional[float] = None
    rmse: Optional[float] = None
    mae: Optional[float] = None
    r2: Optional[float] = None
    training_time: float


class TrainingResults(BaseModel):
    job_id: str
    task_type: str
    target_column: str
    feature_columns: List[str]
    models: List[ModelResult]
    best_model: str
    confusion_matrix: Optional[List[List[int]]] = None
    roc_curve: Optional[Dict[str, Any]] = None
    feature_importance: Optional[Dict[str, float]] = None
    shap_values: Optional[Dict[str, float]] = None
    artifacts: Dict[str, str] = {}


class JobStatus(BaseModel):
    job_id: str
    status: str
    progress: int
