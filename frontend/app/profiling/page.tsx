"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BarChart2, Bot, RefreshCw } from "lucide-react";
import ProfilingCharts from "@/components/ProfilingCharts";
import AIInsightsPanel from "@/components/AIInsights";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorAlert from "@/components/ErrorAlert";
import { profileDataset, getAIInsights } from "@/lib/api";
import type { ProfilingData, AIInsights } from "@/lib/types";
import { useAppStore } from "@/lib/hooks";
import ChatBot from "@/components/ChatBot";

export default function ProfilingPage() {
  const datasetId = useAppStore((s) => s.datasetId);
  const datasetMeta = useAppStore((s) => s.datasetMeta);
  const [profiling, setProfiling] = useState<ProfilingData | null>(null);
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"charts" | "insights">("charts");

  const runProfiling = useCallback(async () => {
    if (!datasetId) return;
    setLoading(true);
    setError(null);
    try {
      const [profilingRes, insightsRes] = await Promise.all([
        profileDataset(datasetId),
        getAIInsights(datasetId).catch(() => null),
      ]);
      setProfiling(profilingRes.profiling);
      if (insightsRes) setInsights(insightsRes.insights);
    } catch (e: unknown) {
      setError("Failed to profile dataset. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [datasetId]);

  useEffect(() => {
    if (datasetId && !profiling) runProfiling();
  }, [datasetId, profiling, runProfiling]);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <Link href="/upload" className="btn-ghost mb-6 -ml-2 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to Upload
        </Link>

        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="section-title text-3xl">Data Profiling</h1>
            {datasetMeta && (
              <p className="section-subtitle mt-1">
                {datasetMeta.filename} · {datasetMeta.rows.toLocaleString()} rows × {datasetMeta.columns} cols
              </p>
            )}
          </motion.div>
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={runProfiling}
              disabled={loading || !datasetId}
              className="btn-ghost border border-[var(--color-border)] disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Re-run
            </motion.button>
          </div>
        </div>

        {!datasetId && (
          <ErrorAlert variant="warning" message="No dataset uploaded. Please upload a file first." />
        )}

        {error && <ErrorAlert message={error} onClose={() => setError(null)} className="mb-6" />}

        {loading ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <LoadingSpinner size="lg" text="Profiling your dataset..." />
          </div>
        ) : profiling ? (
          <>
            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-[var(--color-border)]">
              {[
                { id: "charts" as const, label: "Charts & Statistics", icon: BarChart2 },
                { id: "insights" as const, label: "AI Insights", icon: Bot },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-inter font-medium border-b-2 transition-all -mb-px ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "charts" ? (
              <ProfilingCharts data={profiling} />
            ) : (
              insights ? (
                <AIInsightsPanel insights={insights} type="dataset" />
              ) : (
                <div className="card text-center py-12">
                  <Bot className="h-10 w-10 text-[var(--color-muted)] mx-auto mb-3" />
                  <p className="text-[var(--color-muted)]">AI insights not available</p>
                </div>
              )
            )}

            <div className="mt-8 flex justify-end">
              <Link href="/ml">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-primary">
                  Continue to AutoML <ArrowRight className="h-4 w-4" />
                </motion.button>
              </Link>
            </div>
          </>
        ) : null}
      </div>
      <ChatBot />
    </>
  );
}
