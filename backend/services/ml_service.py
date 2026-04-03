# pyright: reportMissingImports=false

import os
import time
import uuid
import asyncio
import functools
from typing import Dict, Any, List, Optional, Callable
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, roc_curve, auc,
    mean_squared_error, mean_absolute_error, r2_score,
)
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.ensemble import (
    RandomForestClassifier, RandomForestRegressor,
    GradientBoostingClassifier, GradientBoostingRegressor,
    ExtraTreesClassifier, ExtraTreesRegressor,
    AdaBoostClassifier, AdaBoostRegressor,
)
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.svm import SVC, SVR
from sklearn.naive_bayes import GaussianNB
import joblib

from config import settings
from utils.logger import setup_logger

logger = setup_logger(__name__)

try:
    import xgboost as xgb
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

try:
    import lightgbm as lgb
    HAS_LGB = True
except ImportError:
    HAS_LGB = False

try:
    import catboost as cb
    HAS_CB = True
except ImportError:
    HAS_CB = False

try:
    import shap
    HAS_SHAP = True
except ImportError:
    HAS_SHAP = False


# ── Model factory (new instances per job to avoid state sharing) ────────────

def _make_cls_models() -> Dict[str, Any]:
    return {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "Decision Tree": DecisionTreeClassifier(random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1),
        "Extra Trees": ExtraTreesClassifier(n_estimators=100, random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingClassifier(random_state=42),
        "AdaBoost": AdaBoostClassifier(random_state=42),
        "Naive Bayes": GaussianNB(),
        # Distance/margin models wrapped with scaler
        "KNN": Pipeline([("scaler", StandardScaler()), ("model", KNeighborsClassifier(n_neighbors=5))]),
        "SVM": Pipeline([("scaler", StandardScaler()), ("model", SVC(probability=True, random_state=42))]),
    }


def _make_reg_models() -> Dict[str, Any]:
    return {
        "Linear Regression": LinearRegression(),
        "Decision Tree": DecisionTreeRegressor(random_state=42),
        "Random Forest": RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1),
        "Extra Trees": ExtraTreesRegressor(n_estimators=100, random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingRegressor(random_state=42),
        "AdaBoost": AdaBoostRegressor(random_state=42),
        "KNN": Pipeline([("scaler", StandardScaler()), ("model", KNeighborsRegressor(n_neighbors=5))]),
        "SVR": Pipeline([("scaler", StandardScaler()), ("model", SVR())]),
    }


class MLService:
    # ── Internal helpers ────────────────────────────────────────────────────

    def _load(self, file_path: str, extension: str) -> pd.DataFrame:
        loaders = {
            ".csv": lambda p: pd.read_csv(p, low_memory=False),
            ".xlsx": lambda p: pd.read_excel(p),
            ".xls": lambda p: pd.read_excel(p),
            ".json": lambda p: pd.read_json(p),
            ".parquet": lambda p: pd.read_parquet(p),
        }
        loader = loaders.get(extension)
        if not loader:
            raise ValueError(f"Unsupported extension: {extension}")
        return loader(file_path)

    def _detect_task(self, y: pd.Series) -> str:
        if y.dtype == "object" or y.nunique() <= 20:
            return "classification"
        return "regression"

    def _get_models(self, task_type: str, requested: Optional[List[str]] = None) -> Dict[str, Any]:
        base = _make_cls_models() if task_type == "classification" else _make_reg_models()
        if HAS_XGB:
            if task_type == "classification":
                base["XGBoost"] = xgb.XGBClassifier(
                    random_state=42, n_jobs=-1, verbosity=0, eval_metric="logloss"
                )
            else:
                base["XGBoost"] = xgb.XGBRegressor(random_state=42, n_jobs=-1, verbosity=0)
        if HAS_LGB:
            if task_type == "classification":
                base["LightGBM"] = lgb.LGBMClassifier(random_state=42, n_jobs=-1, verbose=-1)
            else:
                base["LightGBM"] = lgb.LGBMRegressor(random_state=42, n_jobs=-1, verbose=-1)
        if HAS_CB:
            if task_type == "classification":
                base["CatBoost"] = cb.CatBoostClassifier(random_seed=42, verbose=0)
            else:
                base["CatBoost"] = cb.CatBoostRegressor(random_seed=42, verbose=0)
        if requested:
            base = {k: v for k, v in base.items() if k in requested}
        return base

    def _feature_importance(self, model: Any, feature_cols: List[str]) -> Dict[str, float]:
        """Unwrap Pipeline wrapper before extracting importances."""
        actual = model.named_steps.get("model", model) if hasattr(model, "named_steps") else model
        if hasattr(actual, "feature_importances_"):
            imp = actual.feature_importances_
            pairs = zip(feature_cols, imp)
        elif hasattr(actual, "coef_"):
            coef = np.abs(actual.coef_).flatten()[: len(feature_cols)]
            pairs = zip(feature_cols, coef)
        else:
            return {}
        return dict(
            sorted({c: round(float(v), 6) for c, v in pairs}.items(), key=lambda x: x[1], reverse=True)
        )

    def _shap_values(self, model: Any, X_train: np.ndarray, X_test: np.ndarray, feature_cols: List[str]) -> Dict[str, float]:
        if not HAS_SHAP:
            return {}
        try:
            actual = model.named_steps.get("model", model) if hasattr(model, "named_steps") else model
            # Apply scaler if pipeline contains one
            if hasattr(model, "named_steps") and "scaler" in model.named_steps:
                scaler = model.named_steps["scaler"]
                X_tr = scaler.transform(X_train)
                X_te = scaler.transform(X_test[:100])
            else:
                X_tr, X_te = X_train, X_test[:100]
            explainer = (
                shap.TreeExplainer(actual)
                if hasattr(actual, "feature_importances_")
                else shap.LinearExplainer(actual, X_tr)
            )
            sv = explainer.shap_values(X_te)
            if isinstance(sv, list):
                sv = sv[0]
            mean_abs = np.abs(sv).mean(axis=0)
            return {c: round(float(v), 6) for c, v in zip(feature_cols, mean_abs)}
        except Exception as exc:
            logger.warning(f"SHAP failed: {exc}")
            return {}

    # ── Sync training core (runs in thread pool) ────────────────────────────

    def _train_sync(
        self,
        file_path: str,
        extension: str,
        target_column: str,
        feature_columns: Optional[List[str]],
        task_type: Optional[str],
        models: Optional[List[str]],
        test_size: float,
        run_tpot: bool,
        job_id: str,
        progress_cb: Optional[Callable[[int], None]],
    ) -> Dict[str, Any]:
        # ── Load & validate ─────────────────────────────────────────────────
        df = self._load(file_path, extension)
        if target_column not in df.columns:
            raise ValueError(f"Target column '{target_column}' not found in dataset")

        y = df[target_column]
        X = df[feature_columns].copy() if feature_columns else df.drop(columns=[target_column]).copy()
        task_type = task_type or self._detect_task(y)

        # ── Preprocess features ─────────────────────────────────────────────
        X = X.select_dtypes(include=[np.number, "object"])
        for col in X.select_dtypes(include=["object"]).columns:
            le = LabelEncoder()
            X = X.copy()
            X[col] = le.fit_transform(X[col].astype(str))
        X = X.fillna(X.median(numeric_only=True))
        feature_cols = X.columns.tolist()

        # ── Encode target ───────────────────────────────────────────────────
        if task_type == "classification":
            le_y = LabelEncoder()
            y_enc = le_y.fit_transform(y.astype(str))
        else:
            y_enc = pd.to_numeric(y, errors="coerce").fillna(y.median()).values

        X_arr = X.values
        X_train, X_test, y_train, y_test = train_test_split(
            X_arr, y_enc, test_size=test_size, random_state=42
        )

        if progress_cb:
            progress_cb(5)

        # ── Train loop ──────────────────────────────────────────────────────
        model_map = self._get_models(task_type, models)
        results: List[Dict[str, Any]] = []
        trained_models: Dict[str, Any] = {}
        n = len(model_map)

        for i, (name, model) in enumerate(model_map.items()):
            try:
                t0 = time.time()
                model.fit(X_train, y_train)
                elapsed = round(time.time() - t0, 3)
                y_pred = model.predict(X_test)

                if task_type == "classification":
                    result: Dict[str, Any] = {
                        "model_name": name,
                        "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
                        "precision": round(float(precision_score(y_test, y_pred, average="weighted", zero_division=0)), 4),
                        "recall": round(float(recall_score(y_test, y_pred, average="weighted", zero_division=0)), 4),
                        "f1_score": round(float(f1_score(y_test, y_pred, average="weighted", zero_division=0)), 4),
                        "training_time": elapsed,
                    }
                else:
                    result = {
                        "model_name": name,
                        "rmse": round(float(np.sqrt(mean_squared_error(y_test, y_pred))), 4),
                        "mae": round(float(mean_absolute_error(y_test, y_pred)), 4),
                        "r2": round(float(r2_score(y_test, y_pred)), 4),
                        "training_time": elapsed,
                    }
                results.append(result)
                trained_models[name] = model
                logger.info(f"[{job_id}] {name}: {elapsed}s")
            except Exception as exc:
                logger.warning(f"[{job_id}] {name} failed: {exc}")

            if progress_cb:
                progress_cb(5 + int(80 * (i + 1) / n))

        if not results:
            raise ValueError("All models failed to train")

        # ── Rank & select best ──────────────────────────────────────────────
        sort_key = "accuracy" if task_type == "classification" else "r2"
        results.sort(key=lambda x: x.get(sort_key, -999.0), reverse=True)
        best_name = results[0]["model_name"]
        best_model = trained_models[best_name]

        if progress_cb:
            progress_cb(87)

        # ── Confusion matrix + ROC ──────────────────────────────────────────
        cm = None
        roc_data = None
        if task_type == "classification":
            y_pred_best = best_model.predict(X_test)
            cm = confusion_matrix(y_test, y_pred_best).tolist()
            if len(np.unique(y_enc)) == 2 and hasattr(best_model, "predict_proba"):
                try:
                    y_prob = best_model.predict_proba(X_test)[:, 1]
                    fpr, tpr, _ = roc_curve(y_test, y_prob)
                    roc_data = {
                        "fpr": fpr.tolist(),
                        "tpr": tpr.tolist(),
                        "auc": round(float(auc(fpr, tpr)), 4),
                    }
                except Exception:
                    pass

        # ── Feature importance + SHAP ───────────────────────────────────────
        feature_imp = self._feature_importance(best_model, feature_cols)
        shap_data = self._shap_values(best_model, X_train, X_test, feature_cols)

        if progress_cb:
            progress_cb(93)

        # ── Persist best model ──────────────────────────────────────────────
        os.makedirs(settings.MODELS_DIR, exist_ok=True)
        model_path = os.path.join(settings.MODELS_DIR, f"{job_id}_best_model.pkl")
        joblib.dump(best_model, model_path)
        artifacts: Dict[str, str] = {"best_model.pkl": model_path}

        # ── Optional TPOT AutoML ────────────────────────────────────────────
        if run_tpot:
            try:
                import tpot as tpot_module  # pyright: ignore[reportMissingImports]
                TpotCls = getattr(
                    tpot_module,
                    "TPOTClassifier" if task_type == "classification" else "TPOTRegressor",
                )
                tpot = TpotCls(generations=5, population_size=20, random_state=42, verbosity=0)
                tpot.fit(X_train, y_train)
                tpot_path = os.path.join(settings.MODELS_DIR, f"{job_id}_tpot_pipeline.py")
                tpot.export(tpot_path)
                artifacts["tpot_pipeline.py"] = tpot_path
            except Exception as exc:
                logger.warning(f"TPOT failed: {exc}")

        if progress_cb:
            progress_cb(100)

        return {
            "job_id": job_id,
            "task_type": task_type,
            "target_column": target_column,
            "feature_columns": feature_cols,
            "models": results,
            "best_model": best_name,
            "confusion_matrix": cm,
            "roc_curve": roc_data,
            "feature_importance": feature_imp,
            "shap_values": shap_data,
            "artifacts": artifacts,
        }

    # ── Public async API ────────────────────────────────────────────────────

    async def train(
        self,
        file_path: str,
        extension: str,
        target_column: str,
        feature_columns: Optional[List[str]] = None,
        task_type: Optional[str] = None,
        models: Optional[List[str]] = None,
        test_size: float = 0.2,
        run_tpot: bool = False,
        job_id: Optional[str] = None,
        progress_cb: Optional[Callable[[int], None]] = None,
    ) -> Dict[str, Any]:
        """Non-blocking training: CPU-heavy work runs in a thread-pool executor."""
        jid = job_id or str(uuid.uuid4())
        loop = asyncio.get_running_loop()
        fn = functools.partial(
            self._train_sync,
            file_path=file_path,
            extension=extension,
            target_column=target_column,
            feature_columns=feature_columns,
            task_type=task_type,
            models=models,
            test_size=test_size,
            run_tpot=run_tpot,
            job_id=jid,
            progress_cb=progress_cb,
        )
        return await loop.run_in_executor(None, fn)
