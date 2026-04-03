from typing import List, Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)

ML_KNOWLEDGE: Dict[tuple, str] = {
    ("accuracy",): "Accuracy = (TP+TN)/Total. The percentage of correct predictions. Best for balanced datasets.",
    ("precision",): "Precision = TP/(TP+FP). Fraction of predicted positives that are actually positive. Use when false positives are costly.",
    ("recall",): "Recall = TP/(TP+FN). Fraction of actual positives detected. Use when false negatives are costly.",
    ("f1",): "F1 = 2*(Precision*Recall)/(Precision+Recall). Harmonic mean — great for imbalanced datasets.",
    ("random forest",): "Random Forest trains many decision trees on random subsets and averages predictions. Robust and handles overfitting well.",
    ("gradient boosting",): "Gradient Boosting builds trees sequentially where each tree corrects the previous one's errors. Very powerful.",
    ("xgboost",): "XGBoost is optimized gradient boosting. Fast, regularized, handles missing values natively. Often wins competitions.",
    ("lightgbm",): "LightGBM uses histogram-based splits for very fast training. Excellent for large datasets.",
    ("catboost",): "CatBoost handles categorical features natively without encoding. Great for datasets with many categorical columns.",
    ("overfitting",): "Overfitting: model memorizes training data but fails on new data. Fix: more data, regularization, simpler model.",
    ("underfitting",): "Underfitting: model is too simple. Fix: more complex model, more features, less regularization.",
    ("cross validation",): "K-Fold CV splits data K times and trains K models. Gives reliable, unbiased performance estimates.",
    ("confusion matrix",): "Confusion matrix: rows=actual, cols=predicted. Diagonal=correct predictions, off-diagonal=errors.",
    ("roc", "auc"): "ROC-AUC: 0.5=random, 1.0=perfect. AUC > 0.8 is considered good for most problems.",
    ("feature importance",): "Feature importance ranks which columns most influence predictions. Higher = more impact on the output.",
    ("shap",): "SHAP explains ML predictions by assigning each feature a contribution score for each individual prediction.",
    ("missing values", "null",): "Handle missing: drop if >70% null. Impute numeric with mean/median, categorical with mode.",
    ("normalization", "scaling"): "Normalization: scale to [0,1]. Standardization: mean=0, std=1. Critical for KNN, SVM, neural networks.",
    ("hyperparameter",): "Hyperparameters configure model training (n_estimators, max_depth, learning_rate). Tune with GridSearchCV or Optuna.",
    ("regularization",): "Regularization (L1/L2) penalizes large weights to prevent overfitting. L1 creates sparse models, L2 shrinks all weights.",
    ("classification",): "Classification predicts categories (yes/no, spam/ham). Use accuracy, F1, ROC-AUC as metrics.",
    ("regression",): "Regression predicts continuous values (price, temperature). Use RMSE, MAE, R-squared as metrics.",
}


class ChatBot:
    def __init__(self, openai_client=None, model: str = "gpt-3.5-turbo"):
        self.openai_client = openai_client
        self.model = model

    async def respond(self, message: str, history: Optional[List[Dict]] = None) -> str:
        if self.openai_client:
            try:
                msgs = [
                    {"role": "system", "content": "You are DataSwiftML, a concise and accurate ML assistant. Answer in 2-4 sentences."}
                ]
                for h in (history or [])[-8:]:
                    if isinstance(h, dict) and "role" in h:
                        msgs.append(h)
                msgs.append({"role": "user", "content": message})
                resp = await self.openai_client.chat.completions.create(
                    model=self.model, messages=msgs, max_tokens=500, temperature=0.7
                )
                return resp.choices[0].message.content
            except Exception as e:
                logger.warning(f"OpenAI failed: {e}")
        return self._fallback(message.lower())

    def _fallback(self, message: str) -> str:
        for keywords, response in ML_KNOWLEDGE.items():
            if any(kw in message for kw in keywords):
                return response
        return (
            "I'm DataSwiftML's AI assistant! Ask me about ML concepts: "
            "accuracy, F1 score, Random Forest, XGBoost, SHAP, cross-validation, "
            "feature importance, or data preprocessing techniques."
        )
