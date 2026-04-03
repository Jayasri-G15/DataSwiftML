from typing import Dict, List, Optional
import numpy as np
import logging

logger = logging.getLogger(__name__)


class ModelExplainer:
    def __init__(self, model, feature_names: List[str]):
        self.model = model
        self.feature_names = feature_names

    def get_feature_importance(self) -> Dict[str, float]:
        if hasattr(self.model, "feature_importances_"):
            imp = self.model.feature_importances_
            return dict(sorted(
                {n: round(float(v), 6) for n, v in zip(self.feature_names, imp)}.items(),
                key=lambda x: x[1], reverse=True,
            ))
        if hasattr(self.model, "coef_"):
            coef = np.abs(self.model.coef_).flatten()[: len(self.feature_names)]
            return dict(sorted(
                {n: round(float(v), 6) for n, v in zip(self.feature_names, coef)}.items(),
                key=lambda x: x[1], reverse=True,
            ))
        return {}

    def get_shap_values(self, X: np.ndarray, max_samples: int = 100) -> Dict[str, float]:
        try:
            import shap
            X_sample = X[:max_samples]
            explainer = (
                shap.TreeExplainer(self.model)
                if hasattr(self.model, "feature_importances_")
                else shap.LinearExplainer(self.model, X_sample)
            )
            sv = explainer.shap_values(X_sample)
            if isinstance(sv, list):
                sv = sv[0]
            mean_abs = np.abs(sv).mean(axis=0)
            return {n: round(float(v), 6) for n, v in zip(self.feature_names, mean_abs)}
        except Exception as e:
            logger.warning(f"SHAP computation failed: {e}")
            return {}
