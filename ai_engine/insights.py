from typing import Dict, Any, List
import pandas as pd
import numpy as np
import logging

logger = logging.getLogger(__name__)


class InsightsEngine:
    def analyze_dataset(self, df: pd.DataFrame) -> Dict[str, Any]:
        rows, cols = df.shape
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        cat_cols = df.select_dtypes(include=["object", "category"]).columns
        missing_pct = round(df.isnull().mean().mean() * 100, 2)
        duplicate_count = int(df.duplicated().sum())

        high_corr_pairs = []
        if len(numeric_cols) >= 2:
            corr = df[numeric_cols].corr().abs()
            for i in range(len(corr.columns)):
                for j in range(i + 1, len(corr.columns)):
                    val = corr.iloc[i, j]
                    if val > 0.85:
                        high_corr_pairs.append((corr.columns[i], corr.columns[j], round(float(val), 3)))

        return {
            "shape": {"rows": rows, "cols": cols},
            "numeric_columns": list(numeric_cols),
            "categorical_columns": list(cat_cols),
            "missing_pct": missing_pct,
            "duplicate_count": duplicate_count,
            "high_correlation_pairs": high_corr_pairs,
        }

    def generate_report_text(self, analysis: Dict[str, Any]) -> List[str]:
        rows, cols = analysis["shape"]["rows"], analysis["shape"]["cols"]
        lines = [
            f"Dataset: {rows:,} rows × {cols} columns.",
            f"Numeric: {len(analysis['numeric_columns'])}, Categorical: {len(analysis['categorical_columns'])}.",
        ]
        if analysis["missing_pct"] > 0:
            lines.append(f"Missing data: {analysis['missing_pct']:.1f}% — imputation recommended.")
        else:
            lines.append("No missing values detected. Clean dataset!")
        if analysis["duplicate_count"] > 0:
            lines.append(f"{analysis['duplicate_count']} duplicates found — remove before training.")
        if analysis["high_correlation_pairs"]:
            pair = analysis["high_correlation_pairs"][0]
            lines.append(f"High correlation: '{pair[0]}' vs '{pair[1]}' ({pair[2]:.2f}) — consider dropping one.")
        return lines

    def build_prompt_context(self, df: "pd.DataFrame") -> str:  # type: ignore[name-defined]
        """Return a compact, token-efficient string suitable for inclusion in an LLM prompt."""
        analysis = self.analyze_dataset(df)
        lines = self.generate_report_text(analysis)
        corr = analysis.get("high_correlation_pairs", [])
        if corr:
            pairs_str = ", ".join(f"{a}&{b}={r}" for a, b, r in corr[:5])
            lines.append(f"High-correlation pairs: {pairs_str}")
        return "\n".join(lines)
