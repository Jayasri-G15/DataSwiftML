"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { UploadCloud, BarChart2, Cpu, Download, ArrowRight, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";
import { useAppStore } from "@/lib/hooks";
import ChatBot from "@/components/ChatBot";

const MODULES = [
  {
    id: "upload",
    href: "/upload",
    icon: UploadCloud,
    title: "Upload",
    desc: "Upload your dataset (CSV, Excel, JSON, Parquet)",
    color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  {
    id: "profiling",
    href: "/profiling",
    icon: BarChart2,
    title: "Profiling",
    desc: "Visualize distributions, correlations, and missing values",
    color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
  {
    id: "ml",
    href: "/ml",
    icon: Cpu,
    title: "AutoML",
    desc: "Train 11+ ML models with SHAP explainability",
    color: "text-primary bg-primary/10 border-primary/20",
  },
  {
    id: "download",
    href: "/download",
    icon: Download,
    title: "Download",
    desc: "Export model, pipeline, and AI insights report",
    color: "text-accent bg-accent/10 border-accent/20",
  },
];

export default function DashboardPage() {
  const datasetId = useAppStore((s) => s.datasetId);
  const datasetMeta = useAppStore((s) => s.datasetMeta);
  const jobId = useAppStore((s) => s.jobId);
  const trainingResults = useAppStore((s) => s.trainingResults);

  const getStatus = (id: string) => {
    if (id === "upload") return !!datasetId;
    if (id === "profiling") return !!datasetId;
    if (id === "ml") return !!datasetId;
    if (id === "download") return !!trainingResults;
    return false;
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="section-title text-3xl">Dashboard</h1>
          <p className="section-subtitle mt-1">Navigate through the AutoML pipeline</p>
        </motion.div>

        {/* Current dataset banner */}
        {datasetMeta && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 card border-accent/30 bg-accent/5"
          >
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-accent" />
                <div>
                  <p className="font-inter font-semibold text-sm text-[var(--color-text)]">
                    Active Dataset: <span className="text-accent">{datasetMeta.filename}</span>
                  </p>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">
                    {datasetMeta.rows.toLocaleString()} rows × {datasetMeta.columns} columns
                  </p>
                </div>
              </div>
              {trainingResults && (
                <div className="text-right">
                  <p className="text-xs text-[var(--color-muted)]">Best Model</p>
                  <p className="font-poppins font-bold text-accent">{trainingResults.best_model}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Module cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MODULES.map((mod, i) => {
            const done = getStatus(mod.id);
            return (
              <motion.div
                key={mod.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={mod.href} className="block h-full">
                  <motion.div
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={clsx(
                      "card-hover h-full flex flex-col border",
                      done ? "border-accent/30" : "border-[var(--color-border)]"
                    )}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={clsx("flex h-12 w-12 items-center justify-center rounded-2xl border", mod.color)}>
                        <mod.icon className="h-6 w-6" />
                      </div>
                      {done && (
                        <span className="badge-accent">Ready</span>
                      )}
                    </div>
                    <h3 className="font-poppins font-semibold text-[var(--color-text)] text-lg">{mod.title}</h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)] leading-relaxed flex-1">{mod.desc}</p>
                    <div className="mt-4 flex items-center text-primary text-sm font-medium">
                      Open <ArrowRight className="ml-1 h-4 w-4" />
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Pipeline status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 card"
        >
          <h3 className="font-poppins font-semibold text-[var(--color-text)] mb-4">Pipeline Progress</h3>
          <div className="flex items-center gap-0 flex-wrap">
            {MODULES.map((mod, i) => {
              const done = getStatus(mod.id);
              return (
                <div key={mod.id} className="flex items-center">
                  <div className={clsx(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold font-poppins border-2 transition-all",
                    done
                      ? "bg-accent border-accent text-white"
                      : "border-[var(--color-border)] text-[var(--color-muted)]"
                  )}>
                    {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                  </div>
                  <p className={clsx("mx-2 text-xs font-inter hidden sm:block", done ? "text-accent" : "text-[var(--color-muted)]")}>
                    {mod.title}
                  </p>
                  {i < MODULES.length - 1 && (
                    <div className={clsx("h-0.5 w-6 sm:w-12", done ? "bg-accent" : "bg-[var(--color-border)]")} />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
      <ChatBot />
    </>
  );
}
