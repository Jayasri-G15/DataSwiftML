import axios from "axios";
import type {
  DatasetMeta,
  DataPreview,
  ProfilingData,
  TrainRequest,
  TrainingResults,
  JobStatus,
  AIInsights,
  ModelInsights,
  ChatMessage,
  FeedbackRequest,
} from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 120_000,
});

// ─── Health ──────────────────────────────────────────────────────────────────
export async function healthCheck() {
  const { data } = await api.get("/api/health");
  return data;
}

// ─── Data ────────────────────────────────────────────────────────────────────
export async function uploadFile(file: File): Promise<DatasetMeta> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<DatasetMeta>("/api/data/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function getDatasetInfo(datasetId: string): Promise<DatasetMeta> {
  const { data } = await api.get<DatasetMeta>(`/api/data/${datasetId}/info`);
  return data;
}

export async function previewDataset(datasetId: string, rows = 50): Promise<DataPreview> {
  const { data } = await api.get<DataPreview>(`/api/data/${datasetId}/preview`, {
    params: { rows },
  });
  return data;
}

export async function deleteDataset(datasetId: string) {
  const { data } = await api.delete(`/api/data/${datasetId}`);
  return data;
}

// ─── Profiling ───────────────────────────────────────────────────────────────
export async function profileDataset(datasetId: string): Promise<{ profiling: ProfilingData }> {
  const { data } = await api.post(`/api/profiling/${datasetId}`);
  return data;
}

// ─── Models ──────────────────────────────────────────────────────────────────
export async function trainModels(request: TrainRequest): Promise<{ job_id: string; status: string }> {
  const { data } = await api.post("/api/models/train", request);
  return data;
}

export async function getJobStatus(jobId: string): Promise<JobStatus> {
  const { data } = await api.get<JobStatus>(`/api/models/${jobId}/status`);
  return data;
}

export async function getJobResults(jobId: string): Promise<{ results: TrainingResults; status: string }> {
  const { data } = await api.get(`/api/models/${jobId}/results`);
  return data;
}

export function getDownloadUrl(jobId: string, artifact: string): string {
  return `${BASE_URL}/api/models/${jobId}/download/${artifact}`;
}

// ─── AI ──────────────────────────────────────────────────────────────────────
export async function getAIInsights(datasetId: string): Promise<{ insights: AIInsights }> {
  const { data } = await api.get(`/api/ai/${datasetId}/insights`);
  return data;
}

export async function getModelInsights(jobId: string): Promise<{ insights: ModelInsights }> {
  const { data } = await api.get(`/api/ai/${jobId}/model-insights`);
  return data;
}

export async function chat(
  message: string,
  history: ChatMessage[],
  datasetId?: string,
  jobId?: string
): Promise<{ response: string }> {
  const { data } = await api.post("/api/ai/chat", {
    message,
    history,
    dataset_id: datasetId,
    job_id: jobId,
  });
  return data;
}

// ─── Feedback ────────────────────────────────────────────────────────────────
export async function submitFeedback(feedback: FeedbackRequest) {
  const { data } = await api.post("/api/feedback", feedback);
  return data;
}

export default api;
