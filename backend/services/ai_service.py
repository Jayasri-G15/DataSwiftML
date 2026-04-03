import os
import sys
import re
from typing import Dict, Any, List, Optional
import pandas as pd
import numpy as np

# Allow importing from ai_engine at the project root
_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _ROOT not in sys.path:
    sys.path.insert(0, _ROOT)

from config import settings
from utils.logger import setup_logger

logger = setup_logger(__name__)

_SAFE_ROLES = {"user", "assistant"}


class AIService:
    def __init__(self):
        self._client = None
        self._provider = (settings.AI_PROVIDER or "copilot").lower()
        self._use_llm = False
        self._model = settings.COPILOT_MODEL

        try:
            from openai import AsyncOpenAI
        except Exception as e:
            logger.warning(f"OpenAI SDK import failed: {e}")
            return

        if self._provider == "copilot":
            if not settings.COPILOT_API_KEY:
                logger.info("Copilot API key not configured; using rule-based AI fallback")
                return
            try:
                self._client = AsyncOpenAI(
                    api_key=settings.COPILOT_API_KEY,
                    base_url=settings.COPILOT_BASE_URL,
                )
                self._model = settings.COPILOT_MODEL
                self._use_llm = True
                logger.info("Copilot API client initialized")
            except Exception as e:
                logger.warning(f"Copilot client init failed: {e}")
                self._use_llm = False
            return

        if self._provider == "openai":
            if not settings.OPENAI_API_KEY:
                logger.info("OpenAI API key not configured; using rule-based AI fallback")
                return
            try:
                kwargs = {"api_key": settings.OPENAI_API_KEY}
                if settings.OPENAI_BASE_URL:
                    kwargs["base_url"] = settings.OPENAI_BASE_URL
                self._client = AsyncOpenAI(**kwargs)
                self._model = settings.OPENAI_MODEL
                self._use_llm = True
                logger.info("OpenAI client initialized")
            except Exception as e:
                logger.warning(f"OpenAI init failed: {e}")
                self._use_llm = False
            return

        logger.warning(f"Unsupported AI_PROVIDER '{self._provider}'; using rule-based fallback")

    def _load(self, file_path: str, extension: str) -> pd.DataFrame:
        loaders = {
            ".csv": lambda p: pd.read_csv(p, low_memory=False),
            ".xlsx": lambda p: pd.read_excel(p),
            ".xls": lambda p: pd.read_excel(p),
            ".json": lambda p: pd.read_json(p),
            ".parquet": lambda p: pd.read_parquet(p),
        }
        return loaders[extension](file_path)

    async def _call_llm(
        self,
        messages: List[Dict[str, str]],
        max_tokens: int = 800,
        temperature: float = 0.7,
    ) -> Optional[str]:
        """Send a pre-built messages list to configured LLM provider and return text reply."""
        if not self._use_llm or not self._client:
            return None
        try:
            resp = await self._client.chat.completions.create(
                model=self._model,
                messages=messages,
                max_tokens=max_tokens,
                temperature=temperature,
            )
            return resp.choices[0].message.content
        except Exception as exc:
            logger.warning(f"LLM call failed ({self._provider}): {exc}")
            return None

    @staticmethod
    def _sanitize_history(history: List[Any]) -> List[Dict[str, str]]:
        """Only keep 'user' and 'assistant' roles to prevent prompt injection."""
        clean = []
        for h in history:
            if not isinstance(h, dict):
                continue
            role = h.get("role", "")
            content = h.get("content", "")
            if role in _SAFE_ROLES and isinstance(content, str) and content.strip():
                clean.append({"role": role, "content": content[:2000]})  # per-message cap
        return clean

    def _rule_based_dataset_insights(self, df: pd.DataFrame) -> Dict[str, Any]:
        rows, cols = df.shape
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        cat_cols = df.select_dtypes(include=["object", "category"]).columns.tolist()
        missing_pct = round(df.isnull().mean().mean() * 100, 1)
        duplicates = int(df.duplicated().sum())

        issues = []
        recommendations = []

        if missing_pct > 0:
            issues.append(f"Dataset has {missing_pct}% missing values.")
            if missing_pct > 20:
                recommendations.append("Impute missing values: mean/median for numeric, mode for categorical columns.")
            else:
                recommendations.append("Low missing values — simple row removal or imputation should work.")

        if duplicates > 0:
            issues.append(f"Found {duplicates} duplicate rows.")
            recommendations.append("Remove duplicates to avoid data leakage and biased training.")

        high_missing = [c for c in df.columns if df[c].isnull().mean() > 0.5]
        if high_missing:
            issues.append(f"Columns with >50% missing: {', '.join(high_missing)}")
            recommendations.append(f"Consider dropping: {', '.join(high_missing)}")

        outlier_cols = []
        for col in numeric_cols:
            series = df[col].dropna()
            if len(series) > 0:
                q1, q3 = series.quantile(0.25), series.quantile(0.75)
                iqr = q3 - q1
                if iqr > 0:
                    outs = ((series < q1 - 1.5 * iqr) | (series > q3 + 1.5 * iqr)).sum()
                    if outs / len(series) > 0.05:
                        outlier_cols.append(col)

        if outlier_cols:
            issues.append(f"Significant outliers in: {', '.join(outlier_cols[:5])}")
            recommendations.append("Use robust scalers or outlier capping for these columns.")

        if not issues:
            issues.append("Dataset looks clean with no major quality issues.")

        return {
            "summary": f"Dataset has {rows:,} rows and {cols} columns. {len(numeric_cols)} numeric, {len(cat_cols)} categorical. Missing: {missing_pct}%.",
            "data_issues": issues,
            "recommendations": recommendations,
            "feature_insights": [
                f"Numeric ({len(numeric_cols)}): {', '.join(numeric_cols[:5])}{'...' if len(numeric_cols) > 5 else ''}",
                f"Categorical ({len(cat_cols)}): {', '.join(cat_cols[:5])}{'...' if len(cat_cols) > 5 else ''}",
            ],
        }

    def _rule_based_model_insights(self, results: Dict[str, Any]) -> Dict[str, Any]:
        task = results.get("task_type", "classification")
        best = results.get("best_model", "")
        models_list = results.get("models", [])
        feature_imp = results.get("feature_importance") or {}
        top_features = list(feature_imp.keys())[:5]

        best_result = next((m for m in models_list if m["model_name"] == best), {})
        if task == "classification":
            acc = best_result.get("accuracy", 0)
            if acc >= 0.90:
                perf_msg = f"Excellent! {best} achieved {acc*100:.1f}% accuracy."
            elif acc >= 0.80:
                perf_msg = f"Good performance. {best} got {acc*100:.1f}% accuracy."
            elif acc >= 0.70:
                perf_msg = f"Moderate ({acc*100:.1f}%). Try feature engineering or hyperparameter tuning."
            else:
                perf_msg = f"Low accuracy ({acc*100:.1f}%). Consider more data or different features."
        else:
            r2 = best_result.get("r2", 0)
            perf_msg = f"{best} achieved R-squared = {r2:.4f}."

        return {
            "model_summary": f"Trained {len(models_list)} models. Best: {best}. {perf_msg}",
            "performance_analysis": perf_msg,
            "top_features": top_features,
            "model_recommendations": [
                f"Key features: {', '.join(top_features)}" if top_features else "Run SHAP analysis for feature importance.",
                "Tune hyperparameters with GridSearchCV or Optuna for better results.",
                "Validate on held-out test set or use k-fold cross-validation.",
                "Monitor for data drift in production.",
            ],
        }

    async def generate_dataset_insights(self, file_path: str, extension: str) -> Dict[str, Any]:
        df = self._load(file_path, extension)
        # Run rule-based analysis first (always available)
        rule_insights = self._rule_based_dataset_insights(df)

        # Build richer prompt context using InsightsEngine
        try:
            from ai_engine.insights import InsightsEngine
            engine = InsightsEngine()
            analysis = engine.analyze_dataset(df)
            report_lines = engine.generate_report_text(analysis)
            extra_ctx = "\n".join(report_lines)
            corr_pairs = analysis.get("high_correlation_pairs", [])
        except Exception:
            extra_ctx = ""
            corr_pairs = []

        if self._use_llm:
            col_sample = df.columns.tolist()[:20]
            missing_per_col = df.isnull().mean().mul(100).round(1)
            high_missing = missing_per_col[missing_per_col > 10].to_dict()
            dtype_counts = {str(k): int(v) for k, v in df.dtypes.value_counts().items()}
            corr_str = ", ".join(f"{a}&{b}={r}" for a, b, r in corr_pairs[:5]) if corr_pairs else "none"

            prompt = (
                f"You are DataSwiftML, an expert data science assistant.\n\n"
                f"Dataset summary:\n"
                f"- Shape: {df.shape[0]:,} rows × {df.shape[1]} columns\n"
                f"- Columns (first 20): {col_sample}\n"
                f"- Dtypes: {dtype_counts}\n"
                f"- Overall missing: {round(df.isnull().mean().mean()*100,1)}%\n"
                f"- Columns with >10% missing: {high_missing or 'none'}\n"
                f"- Duplicates: {int(df.duplicated().sum())}\n"
                f"- High correlation pairs (r>0.85): {corr_str}\n"
            )
            if extra_ctx:
                prompt += f"\nAuto-report:\n{extra_ctx}\n"
            prompt += (
                "\nPlease provide:\n"
                "1. A concise data quality assessment (2-3 sentences).\n"
                "2. Three key data preparation steps before ML training.\n"
                "3. One or two ML algorithm recommendations based on the data shape and types.\n"
                "Keep the response under 200 words."
            )
            messages = [
                {"role": "system", "content": "You are DataSwiftML, a concise expert ML assistant."},
                {"role": "user", "content": prompt},
            ]
            ai_text = await self._call_llm(messages, max_tokens=400)
            if ai_text:
                rule_insights["ai_narrative"] = ai_text

        if corr_pairs:
            rule_insights["high_correlation_pairs"] = [
                {"col_a": a, "col_b": b, "correlation": r} for a, b, r in corr_pairs
            ]
        return rule_insights

    async def generate_model_insights(self, results: Dict[str, Any]) -> Dict[str, Any]:
        rule_insights = self._rule_based_model_insights(results)
        if self._use_llm:
            task = results.get("task_type", "classification")
            best = results.get("best_model", "")
            top_features = list((results.get("feature_importance") or {}).keys())[:8]
            metric_key = "accuracy" if task == "classification" else "r2"

            model_lines = []
            for m in results.get("models", []):
                val = m.get(metric_key, "N/A")
                t = m.get("training_time", "?")
                model_lines.append(f"  {m['model_name']}: {metric_key}={val}, time={t}s")

            prompt = (
                f"You are DataSwiftML, an expert ML assistant.\n\n"
                f"AutoML training completed:\n"
                f"- Task: {task}\n"
                f"- Best model: {best}\n"
                f"- Models trained:\n" + "\n".join(model_lines) + "\n"
                f"- Top features by importance: {top_features}\n"
            )
            if results.get("roc_curve"):
                prompt += f"- ROC-AUC (best model): {results['roc_curve'].get('auc', 'N/A')}\n"
            prompt += (
                "\nPlease provide:\n"
                "1. Performance interpretation (1-2 sentences).\n"
                "2. Why the best model likely won over the others.\n"
                "3. Two concrete next steps (hyperparameter tuning, deployment, monitoring).\n"
                "Keep the response under 180 words."
            )
            messages = [
                {"role": "system", "content": "You are DataSwiftML, a concise expert ML assistant."},
                {"role": "user", "content": prompt},
            ]
            ai_text = await self._call_llm(messages, max_tokens=400)
            if ai_text:
                rule_insights["ai_narrative"] = ai_text
        return rule_insights

    async def chat(
        self,
        message: str,
        history: Optional[List[Any]] = None,
        dataset_id: Optional[str] = None,
        job_id: Optional[str] = None,
    ) -> str:
        if self._use_llm:
            system_msg = (
                "You are DataSwiftML's platform assistant. Answer questions about this platform: "
                "upload, profiling, training, model insights, downloads, reports, API routes, and troubleshooting. "
                "Reply in 1-2 short lines only and include one follow-up question to gather more details."
            )
            msgs: List[Dict[str, str]] = [{"role": "system", "content": system_msg}]

            # Inject available context
            context_parts = []
            if dataset_id:
                context_parts.append(f"Active dataset ID: {dataset_id}")
            if job_id:
                context_parts.append(f"Active training job ID: {job_id}")
            if context_parts:
                msgs.append({"role": "system", "content": "Context: " + "; ".join(context_parts)})

            # Sanitize history — only allow safe roles to prevent prompt injection
            for h in self._sanitize_history(history or [])[-10:]:
                msgs.append(h)

            msgs.append({"role": "user", "content": message})
            resp = await self._call_llm(msgs, max_tokens=160, temperature=0.4)
            if resp:
                return self._format_chat_response(resp)
        return self._format_chat_response(self._fallback(message.lower()))

    def _format_chat_response(self, text: str) -> str:
        """Force chatbot output to 1-2 short lines and include one follow-up question."""
        if not isinstance(text, str) or not text.strip():
            return "I can help with uploads, training, insights, and downloads. What are you trying to do right now?"

        cleaned = " ".join(text.strip().split())
        # Split into sentence-like chunks and keep at most 2 short lines.
        chunks = [c.strip() for c in re.split(r"(?<=[.!?])\s+", cleaned) if c.strip()]
        if not chunks:
            chunks = [cleaned]

        lines = chunks[:2]
        has_question = any("?" in ln for ln in lines)

        if len(lines) == 1 and not has_question:
            lines.append("Would you like steps, troubleshooting, or an example?")
        elif len(lines) == 2 and not has_question:
            lines[1] = "Would you like steps, troubleshooting, or an example?"

        # Keep each line reasonably short for chat bubble readability.
        compact_lines = []
        for ln in lines:
            words = ln.split()
            if len(words) > 18:
                ln = " ".join(words[:18]).rstrip(".,;:") + "..."
            compact_lines.append(ln)

        return "\n".join(compact_lines[:2])

    def _fallback(self, msg: str) -> str:
        kb = {
            ("accuracy",): "Accuracy = (TP+TN)/Total. Best for balanced datasets.",
            ("precision",): "Precision = TP/(TP+FP). Use when false positives are costly.",
            ("recall",): "Recall = TP/(TP+FN). Use when false negatives are costly.",
            ("f1",): "F1 = 2*(P*R)/(P+R). Best for imbalanced datasets.",
            ("random forest",): "Random Forest builds many decision trees and averages predictions. Robust and handles overfitting well.",
            ("xgboost",): "XGBoost is a powerful gradient boosting algorithm. Fast, regularized, handles missing values.",
            ("overfitting",): "Overfitting: model memorizes training data. Fix: more data, regularization, simpler model.",
            ("confusion matrix",): "Confusion matrix shows TP, FP, TN, FN. Diagonal = correct predictions.",
            ("roc", "auc"): "ROC-AUC: 0.5=random, 1.0=perfect. AUC > 0.8 is typically good.",
            ("missing values", "null",): "Handle missing: drop if >70% null, impute numeric with median, categorical with mode.",
            ("feature importance",): "Feature importance shows which columns most influence predictions. Use SHAP for model-agnostic explanations.",
            ("shap",): "SHAP (SHapley Additive exPlanations) explains predictions by quantifying each feature contribution.",
            ("cross validation",): "Cross-validation trains K models on different data splits. Gives reliable performance estimates.",
            ("upload", "dataset", "file", "csv", "excel", "json", "parquet"): "Use Upload to add CSV, Excel, JSON, or Parquet and then continue to Profiling and AutoML.",
            ("size", "limit", "max file", "1000mb", "1gb"): "The platform upload limit is 1000 MB per file.",
            ("profiling", "profile"): "Profiling shows missing values, correlations, distributions, and outliers before model training.",
            ("train", "training", "automl", "model"): "AutoML trains multiple models, compares metrics, and selects the best model automatically.",
            ("download", "artifact", "pkl", "pipeline"): "You can download artifacts like best_model.pkl and tpot_pipeline.py from the Download section.",
            ("insights", "ai insights", "recommendation"): "AI insights summarize data quality, model performance, and next optimization steps.",
            ("report", "ai report", "summary"): "Each completed job stores an AI report summary along with structured model insights.",
            ("api", "endpoint", "docs"): "API docs are available at /api/docs with routes for upload, profiling, training, and AI chat/insights.",
            ("dashboard",): "The dashboard is the workflow hub: upload data, run profiling, train models, and review results.",
            ("error", "failed", "not working", "issue", "bug"): "I can help troubleshoot quickly if you share the page, action, and exact error message.",
        }
        for keywords, response in kb.items():
            if any(kw in msg for kw in keywords):
                return response
        return "I can answer questions about DataSwiftML workflows, AI insights, training, downloads, and API usage."
