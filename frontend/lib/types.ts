// ─── Dataset ────────────────────────────────────────────────────────────────
export interface DatasetMeta {
  dataset_id: string;
  filename: string;
  file_path: string;
  size_bytes: number;
  extension: string;
  rows: number;
  columns: number;
  column_names: string[];
}

export interface DataPreview {
  dataset_id: string;
  preview: Record<string, unknown>[];
  total_rows: number;
}

// ─── Profiling ───────────────────────────────────────────────────────────────
export interface ColumnStat {
  name: string;
  dtype: string;
  missing: number;
  missing_pct: number;
  unique: number;
  mean?: number;
  median?: number;
  std?: number;
  min?: number;
  max?: number;
  skew?: number;
}

export interface ProfilingData {
  basic: {
    rows: number;
    columns: number;
    memory_mb: number;
    duplicates: number;
  };
  columns: ColumnStat[];
  missing_values: Record<string, number>;
  correlation: Record<string, Record<string, number>>;
  distributions: Record<string, { bins: number[]; counts: number[] }>;
  categorical_top_values: Record<string, { labels: string[]; counts: number[] }>;
  numeric_columns: string[];
  categorical_columns: string[];
}

// ─── ML ──────────────────────────────────────────────────────────────────────
export interface ModelResult {
  model_name: string;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1_score?: number;
  rmse?: number;
  mae?: number;
  r2?: number;
  training_time: number;
}

export interface TrainRequest {
  dataset_id: string;
  target_column: string;
  feature_columns?: string[];
  task_type?: "classification" | "regression";
  models?: string[];
  test_size?: number;
  run_tpot?: boolean;
}

export interface TrainingResults {
  job_id: string;
  task_type: "classification" | "regression";
  target_column: string;
  feature_columns: string[];
  models: ModelResult[];
  best_model: string;
  confusion_matrix?: number[][];
  roc_curve?: { fpr: number[]; tpr: number[]; auc: number };
  feature_importance?: Record<string, number>;
  shap_values?: Record<string, number>;
  artifacts?: Record<string, string>;
}

export interface JobStatus {
  job_id: string;
  status: "queued" | "running" | "completed" | "failed";
  progress: number;
  results?: TrainingResults;
  error?: string;
}

// ─── AI ──────────────────────────────────────────────────────────────────────
export interface AIInsights {
  summary: string;
  data_issues: string[];
  recommendations: string[];
  feature_insights: string[];
  ai_narrative?: string;
}

export interface ModelInsights {
  model_summary: string;
  performance_analysis: string;
  top_features: string[];
  model_recommendations: string[];
  ai_narrative?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

// ─── Feedback ────────────────────────────────────────────────────────────────
export interface FeedbackRequest {
  name: string;
  email: string;
  message: string;
  rating?: number;
}

// ─── Store ───────────────────────────────────────────────────────────────────
export interface AppStore {
  datasetId: string | null;
  datasetMeta: DatasetMeta | null;
  jobId: string | null;
  trainingResults: TrainingResults | null;
  setDataset: (id: string, meta: DatasetMeta) => void;
  setJob: (id: string) => void;
  setResults: (results: TrainingResults) => void;
  reset: () => void;
}
