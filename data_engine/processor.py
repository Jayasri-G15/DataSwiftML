import pandas as pd
import numpy as np
from typing import Optional


class DataProcessor:
    def clean(self, df: pd.DataFrame, strategy: str = "median") -> pd.DataFrame:
        """Drop high-null columns and impute remaining missing values."""
        high_missing = [c for c in df.columns if df[c].isnull().mean() > 0.7]
        df = df.drop(columns=high_missing)
        for col in df.select_dtypes(include=[np.number]).columns:
            fill = df[col].median() if strategy == "median" else (df[col].mean() if strategy == "mean" else 0)
            df[col] = df[col].fillna(fill)
        for col in df.select_dtypes(include=["object", "category"]).columns:
            mode = df[col].mode()
            df[col] = df[col].fillna(mode[0] if not mode.empty else "unknown")
        return df

    def encode_categoricals(self, df: pd.DataFrame) -> pd.DataFrame:
        """Label-encode all categorical columns."""
        from sklearn.preprocessing import LabelEncoder
        for col in df.select_dtypes(include=["object", "category"]).columns:
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col].astype(str))
        return df

    def scale_numerics(self, df: pd.DataFrame, method: str = "standard") -> pd.DataFrame:
        """Scale numeric columns using StandardScaler or MinMaxScaler."""
        from sklearn.preprocessing import StandardScaler, MinMaxScaler
        scaler = StandardScaler() if method == "standard" else MinMaxScaler()
        num_cols = df.select_dtypes(include=[np.number]).columns
        if len(num_cols):
            df[num_cols] = scaler.fit_transform(df[num_cols])
        return df

    def remove_duplicates(self, df: pd.DataFrame) -> pd.DataFrame:
        return df.drop_duplicates().reset_index(drop=True)

    def sample_for_size(self, df: pd.DataFrame, max_rows: int) -> pd.DataFrame:
        if len(df) > max_rows:
            return df.sample(n=max_rows, random_state=42).reset_index(drop=True)
        return df
