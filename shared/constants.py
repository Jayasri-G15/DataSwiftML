APP_NAME = "DataSwiftML"
APP_VERSION = "1.0.0"
APP_DESCRIPTION = "AI-powered AutoML platform"

MAX_FILE_SIZE_MB = 1000
ALLOWED_EXTENSIONS = [".csv", ".xlsx", ".xls", ".json", ".parquet"]

DEFAULT_TEST_SIZE = 0.2
DEFAULT_RANDOM_STATE = 42

CLASSIFICATION_MODELS = [
    "Logistic Regression", "Decision Tree", "Random Forest",
    "KNN", "SVM", "Naive Bayes", "Gradient Boosting",
    "Extra Trees", "XGBoost", "LightGBM", "CatBoost",
]

REGRESSION_MODELS = [
    "Linear Regression", "Decision Tree", "Random Forest",
    "KNN", "SVR", "Gradient Boosting", "Extra Trees",
    "XGBoost", "LightGBM", "CatBoost",
]

COLOR_PRIMARY = "#4F46E5"
COLOR_ACCENT = "#22C55E"
COLOR_BG_DARK = "#0F172A"
COLOR_BG_LIGHT = "#FFFFFF"
