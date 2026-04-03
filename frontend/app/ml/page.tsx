"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Cpu, Play, RefreshCw } from "lucide-react";
import MLResults from "@/components/MLResults";
import AIInsightsPanel from "@/components/AIInsights";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorAlert from "@/components/ErrorAlert";
import { trainModels, getJobStatus, getJobResults, getModelInsights } from "@/lib/api";
import type { TrainingResults, ModelInsights } from "@/lib/types";
import { useAppStore } from "@/lib/hooks";
import ChatBot from "@/components/ChatBot";

const ALL_MODELS = [
  "Logistic Regression", "Decision Tree", "Random Forest", "KNN", "SVM",
  "Naive Bayes", "Gradient Boosting", "Extra Trees", "AdaBoost", "XGBoost", "LightGBM", "CatBoost",
];

export default function MLPage() {
  const datasetId = useAppStore((s) => s.datasetId);
  const datasetMeta = useAppStore((s) => s.datasetMeta);
  const setJob = useAppStore((s) => s.setJob);
  const setResults = useAppStore((s) => s.setResults);
  const storedResults = useAppStore((s) => s.trainingResults);

  const [targetCol, setTargetCol] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>(ALL_MODELS.slice(0, 8));
  const [taskType, setTaskType] = useState<"auto" | "classification" | "regression">("auto");
  const [testSize, setTestSize] = useState(0.2);
  const [runTpot, setRunTpot] = useState(false);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResultsLocal] = useState<TrainingResults | null>(storedResults);
  const [insights, setInsights] = useState<ModelInsights | null>(null);
  const [activeTab, setActiveTab] = useState<"config" | "results" | "insights">(storedResults ? "results" : "config");

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const columns = datasetMeta?.column_names ?? [];

  const toggleModel = (m: string) =>
    setSelectedModels((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);

  const startTraining = async () => {
    if (!datasetId || !targetCol) return;
    setError(null);
    setLoading(true);
    setStatus("Starting training...");
    try {
      const { job_id } = await trainModels({
        dataset_id: datasetId,
        target_column: targetCol,
        models: selectedModels.length ? selectedModels : undefined,
        task_type: taskType === "auto" ? undefined : taskType,
        test_size: testSize,
        run_tpot: runTpot,
      });

      setJob(job_id);
      setStatus("Training models...");

      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await getJobStatus(job_id);
          if (statusRes.status === "completed") {
            clearInterval(pollRef.current!);
            const { results: r } = await getJobResults(job_id);
            setResultsLocal(r);
            setResults(r);
            setStatus(null);
            setLoading(false);
            setActiveTab("results");
            // Fetch model insights
            getModelInsights(job_id).then((res) => setInsights(res.insights)).catch(() => null);
          } else if (statusRes.status === "failed") {
            clearInterval(pollRef.current!);
            setError("Training failed. Please check your data and try again.");
            setLoading(false);
            setStatus(null);
          }
        } catch (e) {
          clearInterval(pollRef.current!);
          setError("Error checking training status.");
          setLoading(false);
          setStatus(null);
        }
      }, 3000);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(msg || "Failed to start training.");
      setLoading(false);
      setStatus(null);
    }
  };

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <Link href="/profiling" className="btn-ghost mb-6 -ml-2 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to Profiling
        </Link>

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="section-title text-3xl">AutoML Training</h1>
          <p className="section-subtitle mt-1">Configure and train multiple ML models at once</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mt-6 mb-6 border-b border-[var(--color-border)]">
          {[
            { id: "config" as const, label: "Configuration" },
            { id: "results" as const, label: "Results", disabled: !results },
            { id: "insights" as const, label: "AI Insights", disabled: !insights },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-inter font-medium border-b-2 transition-all -mb-px disabled:opacity-40 ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : tab.disabled
                  ? "border-transparent text-[var(--color-muted)] opacity-40 cursor-not-allowed"
                  : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {tab.label}
              {tab.id === "results" && results && (
                <span className="ml-2 badge-accent">Done</span>
              )}
            </button>
          ))}
        </div>

        {error && <ErrorAlert message={error} onClose={() => setError(null)} className="mb-6" />}

        {activeTab === "config" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Target column */}
              <div className="card space-y-4">
                <h3 className="font-poppins font-semibold text-[var(--color-text)]">Target & Task</h3>
                <div>
                  <label className="block text-sm font-inter font-medium text-[var(--color-muted)] mb-2">
                    Target Column <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={targetCol}
                    onChange={(e) => setTargetCol(e.target.value)}
                    className="input-field"
                  >
                    <option value="">— Select target column —</option>
                    {columns.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-inter font-medium text-[var(--color-muted)] mb-2">Task Type</label>
                  <div className="flex gap-3">
                    {(["auto", "classification", "regression"] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTaskType(t)}
                        className={`flex-1 py-2 rounded-xl border text-sm font-inter font-medium capitalize transition-all ${
                          taskType === t
                            ? "border-primary bg-primary text-white"
                            : "border-[var(--color-border)] text-[var(--color-muted)] hover:border-primary/50"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-inter font-medium text-[var(--color-muted)] mb-2">
                    Test Split: <span className="text-primary">{(testSize * 100).toFixed(0)}%</span>
                  </label>
                  <input
                    type="range" min="0.1" max="0.4" step="0.05"
                    value={testSize}
                    onChange={(e) => setTestSize(parseFloat(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox" checked={runTpot}
                    onChange={(e) => setRunTpot(e.target.checked)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  <span className="text-sm font-inter text-[var(--color-text)]">
                    Run TPOT AutoML <span className="text-[var(--color-muted)] text-xs">(slow but thorough)</span>
                  </span>
                </label>
              </div>

              {/* Model selection */}
              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-poppins font-semibold text-[var(--color-text)]">Models</h3>
                  <div className="flex gap-2">
                    <button onClick={() => setSelectedModels(ALL_MODELS)} className="text-xs text-primary hover:underline">All</button>
                    <span className="text-[var(--color-muted)]">/</span>
                    <button onClick={() => setSelectedModels([])} className="text-xs text-[var(--color-muted)] hover:underline">None</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_MODELS.map((m) => (
                    <label key={m} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedModels.includes(m)}
                        onChange={() => toggleModel(m)}
                        className="h-3.5 w-3.5 accent-primary"
                      />
                      <span className="text-sm font-inter text-[var(--color-muted)] group-hover:text-[var(--color-text)] transition-colors">
                        {m}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-3 text-xs text-[var(--color-muted)]">
                  {selectedModels.length} model{selectedModels.length !== 1 ? "s" : ""} selected
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={startTraining}
                disabled={loading || !datasetId || !targetCol || selectedModels.length === 0}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed py-3.5 px-8"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" /> {status || "Training..."}
                  </>
                ) : (
                  <><Play className="h-4 w-4" /> Start Training</>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}

        {activeTab === "results" && results && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <MLResults results={results} />
            <div className="mt-8 flex justify-end">
              <Link href="/download">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-primary">
                  Continue to Download <ArrowRight className="h-4 w-4" />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        )}

        {activeTab === "insights" && insights && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <AIInsightsPanel insights={insights} type="model" />
          </motion.div>
        )}
      </div>
      <ChatBot />
    </>
  );
}
