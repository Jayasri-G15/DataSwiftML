import os
import json
import aiofiles
from typing import Optional, Dict, Any, List
import pandas as pd

from config import settings
from utils.logger import setup_logger

logger = setup_logger(__name__)


class DataService:
    async def get_metadata(self, dataset_id: str) -> Optional[Dict[str, Any]]:
        meta_path = os.path.join(settings.UPLOAD_DIR, f"{dataset_id}.json")
        if not os.path.exists(meta_path):
            return None
        async with aiofiles.open(meta_path, "r") as f:
            content = await f.read()
        return json.loads(content)

    async def validate_dataset(self, file_path: str, extension: str) -> Dict[str, Any]:
        errors = []
        warnings = []
        try:
            df = self._load_dataframe(file_path, extension)
        except Exception as e:
            return {"valid": False, "errors": [f"Cannot read file: {str(e)}"]}

        if df is None or len(df) == 0:
            errors.append("Dataset is empty")
        else:
            if df.columns.tolist() == list(range(len(df.columns))):
                errors.append("Dataset appears to be missing headers")
            null_pct = df.isnull().mean().mean() * 100
            if null_pct > 80:
                errors.append(f"Dataset has {null_pct:.1f}% missing values — too many nulls")
            elif null_pct > 50:
                warnings.append(f"Dataset has {null_pct:.1f}% missing values")
            if len(df.columns) < 2:
                errors.append("Dataset needs at least 2 columns")

        if errors:
            return {"valid": False, "errors": errors, "warnings": warnings}

        return {
            "valid": True,
            "rows": len(df),
            "columns": len(df.columns),
            "column_names": df.columns.tolist(),
            "warnings": warnings,
        }

    async def get_preview(self, file_path: str, extension: str, rows: int = 50) -> List[Dict]:
        df = self._load_dataframe(file_path, extension)
        df = df.head(rows)
        for col in df.columns:
            if str(df[col].dtype) == "datetime64[ns]":
                df[col] = df[col].astype(str)
        return df.fillna("").to_dict(orient="records")

    async def delete_dataset(self, dataset_id: str) -> bool:
        meta = await self.get_metadata(dataset_id)
        if not meta:
            return False
        for path in [meta["file_path"], os.path.join(settings.UPLOAD_DIR, f"{dataset_id}.json")]:
            if os.path.exists(path):
                os.remove(path)
        return True

    def _load_dataframe(self, file_path: str, extension: str) -> pd.DataFrame:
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
