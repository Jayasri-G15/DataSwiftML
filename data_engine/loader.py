import os
from typing import Optional
import pandas as pd
import logging

logger = logging.getLogger(__name__)


class DataLoader:
    LOADERS = {
        ".csv": "_load_csv",
        ".xlsx": "_load_excel",
        ".xls": "_load_excel",
        ".json": "_load_json",
        ".parquet": "_load_parquet",
    }

    def load(self, file_path: str, extension: Optional[str] = None, nrows: Optional[int] = None) -> pd.DataFrame:
        if extension is None:
            extension = os.path.splitext(file_path)[1].lower()
        method_name = self.LOADERS.get(extension)
        if not method_name:
            raise ValueError(f"Unsupported extension: {extension}")
        return getattr(self, method_name)(file_path, nrows)

    def _load_csv(self, path: str, nrows: Optional[int]) -> pd.DataFrame:
        return pd.read_csv(path, low_memory=False, nrows=nrows)

    def _load_excel(self, path: str, nrows: Optional[int]) -> pd.DataFrame:
        return pd.read_excel(path, nrows=nrows)

    def _load_json(self, path: str, nrows: Optional[int]) -> pd.DataFrame:
        df = pd.read_json(path)
        return df.head(nrows) if nrows else df

    def _load_parquet(self, path: str, nrows: Optional[int]) -> pd.DataFrame:
        df = pd.read_parquet(path)
        return df.head(nrows) if nrows else df

    def load_with_dask(self, file_path: str, extension: Optional[str] = None):
        """Load large files using Dask for out-of-core processing."""
        try:
            import dask.dataframe as dd
            ext = extension or os.path.splitext(file_path)[1].lower()
            if ext == ".csv":
                return dd.read_csv(file_path, low_memory=False)
            elif ext == ".parquet":
                return dd.read_parquet(file_path)
            else:
                # Fallback to pandas with Dask wrapper
                return dd.from_pandas(self.load(file_path, ext), npartitions=4)
        except ImportError:
            logger.warning("Dask not installed, falling back to pandas")
            return self.load(file_path, extension)
