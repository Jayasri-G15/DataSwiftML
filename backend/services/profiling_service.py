import pandas as pd
import numpy as np
from typing import Dict, Any
from utils.logger import setup_logger

logger = setup_logger(__name__)


class ProfilingService:
    def _load(self, file_path: str, extension: str) -> pd.DataFrame:
        loaders = {
            ".csv": lambda p: pd.read_csv(p, low_memory=False),
            ".xlsx": lambda p: pd.read_excel(p),
            ".xls": lambda p: pd.read_excel(p),
            ".json": lambda p: pd.read_json(p),
            ".parquet": lambda p: pd.read_parquet(p),
        }
        return loaders[extension](file_path)

    async def profile(self, file_path: str, extension: str) -> Dict[str, Any]:
        df = self._load(file_path, extension)

        basic = {
            "rows": len(df),
            "columns": len(df.columns),
            "memory_mb": round(df.memory_usage(deep=True).sum() / 1024 / 1024, 2),
            "duplicates": int(df.duplicated().sum()),
        }

        col_stats = []
        for col in df.columns:
            series = df[col]
            stat = {
                "name": col,
                "dtype": str(series.dtype),
                "missing": int(series.isnull().sum()),
                "missing_pct": round(series.isnull().mean() * 100, 2),
                "unique": int(series.nunique()),
            }
            if pd.api.types.is_numeric_dtype(series) and not series.isnull().all():
                stat.update({
                    "mean": round(float(series.mean()), 4),
                    "median": round(float(series.median()), 4),
                    "std": round(float(series.std()), 4),
                    "min": round(float(series.min()), 4),
                    "max": round(float(series.max()), 4),
                    "skew": round(float(series.skew()), 4),
                })
            col_stats.append(stat)

        missing_vals = {col: int(df[col].isnull().sum()) for col in df.columns if df[col].isnull().sum() > 0}

        numeric_df = df.select_dtypes(include=[np.number])
        correlation = {}
        if len(numeric_df.columns) >= 2:
            corr_matrix = numeric_df.corr().fillna(0)
            correlation = corr_matrix.to_dict()

        distributions = {}
        for col in numeric_df.columns[:10]:
            series = df[col].dropna()
            if len(series) > 0:
                hist, bins = np.histogram(series, bins=20)
                distributions[col] = {
                    "bins": [round(float(b), 4) for b in bins[:-1]],
                    "counts": [int(c) for c in hist],
                }

        cat_top = {}
        cat_cols = df.select_dtypes(include=["object", "category"]).columns
        for col in cat_cols[:10]:
            top = df[col].value_counts().head(10)
            cat_top[col] = {"labels": top.index.tolist(), "counts": top.values.tolist()}

        return {
            "basic": basic,
            "columns": col_stats,
            "missing_values": missing_vals,
            "correlation": correlation,
            "distributions": distributions,
            "categorical_top_values": cat_top,
            "numeric_columns": numeric_df.columns.tolist(),
            "categorical_columns": cat_cols.tolist(),
        }

    async def get_summary(self, file_path: str, extension: str) -> Dict[str, Any]:
        df = self._load(file_path, extension)
        return {
            "shape": list(df.shape),
            "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
            "missing": {col: int(df[col].isnull().sum()) for col in df.columns},
        }
