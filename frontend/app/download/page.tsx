"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Download, Package, Code, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { getDownloadUrl } from "@/lib/api";
import { useAppStore } from "@/lib/hooks";
import ChatBot from "@/components/ChatBot";

const ARTIFACTS = [
  {
    id: "best_model.pkl",
    icon: Package,
    title: "Best Model (.pkl)",
    desc: "Serialized scikit-learn model ready for production deployment",
    color: "text-primary bg-primary/10",
  },
  {
    id: "tpot_pipeline.py",
    icon: Code,
    title: "TPOT Pipeline (.py)",
    desc: "Auto-generated Python ML pipeline from TPOT AutoML",
    color: "text-purple-400 bg-purple-500/10",
  },
];

export default function DownloadPage() {
  const jobId = useAppStore((s) => s.jobId);
  const trainingResults = useAppStore((s) => s.trainingResults);

  const hasResults = !!trainingResults;
  const artifacts = trainingResults?.artifacts ?? {};

  return (
    <>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        <Link href="/ml" className="btn-ghost mb-6 -ml-2 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to AutoML
        </Link>

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="section-title text-3xl">Download Results</h1>
          <p className="section-subtitle mt-1">Export your trained model and AI reports</p>
        </motion.div>

        {!hasResults ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-10 card text-center py-12"
          >
            <AlertCircle className="h-12 w-12 text-[var(--color-muted)] mx-auto mb-4" />
            <p className="font-poppins font-semibold text-[var(--color-text)]">No trained models yet</p>
            <p className="text-sm text-[var(--color-muted)] mt-2">Complete the ML training step first.</p>
            <Link href="/ml" className="btn-primary mt-6 inline-flex">
              Go to AutoML
            </Link>
          </motion.div>
        ) : (
          <div className="mt-8 space-y-6">
            {/* Summary */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card border-accent/30 bg-accent/5"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-accent" />
                <div>
                  <p className="font-poppins font-bold text-[var(--color-text)]">
                    Training Completed!
                  </p>
                  <p className="text-sm text-[var(--color-muted)]">
                    Best model: <span className="font-semibold text-accent">{trainingResults.best_model}</span>
                    {trainingResults.task_type === "classification" && trainingResults.models[0]?.accuracy && (
                      <span className="ml-2">
                        · Accuracy: <span className="text-primary font-semibold">
                          {(trainingResults.models[0].accuracy * 100).toFixed(1)}%
                        </span>
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Artifact cards */}
            <div className="grid sm:grid-cols-2 gap-4">
              {ARTIFACTS.map((a, i) => {
                const available = !!artifacts[a.id];
                return (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`card ${available ? "card-hover" : "opacity-60"}`}
                  >
                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${a.color}`}>
                      <a.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-poppins font-semibold text-[var(--color-text)]">{a.title}</h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)] leading-relaxed">{a.desc}</p>
                    <div className="mt-4">
                      {available && jobId ? (
                        <a
                          href={getDownloadUrl(jobId, a.id)}
                          download={a.id}
                          className="btn-primary text-sm py-2 inline-flex"
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </a>
                      ) : (
                        <span className="text-xs text-[var(--color-muted)]">
                          {a.id === "tpot_pipeline.py" ? "Enable TPOT in training to generate" : "Not available"}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Next steps */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="card"
            >
              <h3 className="font-poppins font-semibold text-[var(--color-text)] mb-4">Next Steps</h3>
              <div className="space-y-3">
                {[
                  "Load your model: `import joblib; model = joblib.load(\"best_model.pkl\")`",
                  "Make predictions: `model.predict(X_new)`",
                  "For production, wrap in a FastAPI endpoint",
                  "Monitor for data drift periodically",
                ].map((step, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <span className="badge-primary flex-shrink-0">{i + 1}</span>
                    <code className="text-[var(--color-muted)] font-mono text-xs leading-relaxed">{step}</code>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Start over */}
            <div className="flex justify-between">
              <Link href="/dashboard" className="btn-ghost border border-[var(--color-border)]">
                Back to Dashboard
              </Link>
              <Link href="/upload">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-primary">
                  Start New Analysis
                </motion.button>
              </Link>
            </div>
          </div>
        )}
      </div>
      <ChatBot />
    </>
  );
}
