from typing import Any, Dict, List, Optional
import numpy as np
from sklearn.base import BaseEstimator
from sklearn.model_selection import cross_val_score
import logging

logger = logging.getLogger(__name__)


class ModelTrainer:
    def __init__(self, task_type: str = "classification"):
        self.task_type = task_type
        self.trained_models: Dict[str, BaseEstimator] = {}

    def train_single(self, model: BaseEstimator, X_train: np.ndarray, y_train: np.ndarray, name: str) -> BaseEstimator:
        model.fit(X_train, y_train)
        self.trained_models[name] = model
        return model

    def cross_validate(self, model: BaseEstimator, X: np.ndarray, y: np.ndarray, cv: int = 5) -> Dict[str, float]:
        scoring = "accuracy" if self.task_type == "classification" else "r2"
        scores = cross_val_score(model, X, y, cv=cv, scoring=scoring, n_jobs=-1)
        return {
            "mean": round(float(scores.mean()), 4),
            "std": round(float(scores.std()), 4),
            "scores": [round(float(s), 4) for s in scores],
        }

    def get_best_model(self, metric: str = "accuracy") -> Optional[BaseEstimator]:
        if not self.trained_models:
            return None
        return list(self.trained_models.values())[0]
