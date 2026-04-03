import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppStore, DatasetMeta, TrainingResults } from "./types";

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      datasetId: null,
      datasetMeta: null,
      jobId: null,
      trainingResults: null,

      setDataset: (id: string, meta: DatasetMeta) =>
        set({ datasetId: id, datasetMeta: meta, jobId: null, trainingResults: null }),

      setJob: (id: string) => set({ jobId: id, trainingResults: null }),

      setResults: (results: TrainingResults) =>
        set({ trainingResults: results }),

      reset: () =>
        set({ datasetId: null, datasetMeta: null, jobId: null, trainingResults: null }),
    }),
    { name: "dataswiftml-store" }
  )
);

// Re-export types for convenience
export type { AppStore, DatasetMeta, TrainingResults };
