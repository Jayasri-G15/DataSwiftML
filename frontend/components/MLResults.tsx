"use client";

import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell,
} from "recharts";
import { Trophy, Clock, TrendingUp } from "lucide-react";
import type { TrainingResults, ModelResult } from "@/lib/types";

interface MLResultsProps {
  results: TrainingResults;
}

const COLORS = ["#4F46E5", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4", "#F97316", "#84CC16"];

export default function MLResults({ results }: MLResultsProps) {
  const { models, best_model, task_type, confusion_matrix, roc_curve, feature_importance, shap_values } = results;

  const isClassification = task_type === "classification";
  const sortedModels = [...models].sort((a, b) => {
    const ka = isClassification ? (a.accuracy ?? 0) : (a.r2 ?? -999);
    const kb = isClassification ? (b.accuracy ?? 0) : (b.r2 ?? -999);
    return kb - ka;
  });

  const featureData = Object.entries(feature_importance || shap_values || {})
    .slice(0, 15)
    .map(([name, value]) => ({ name: name.length > 15 ? name.slice(0, 15) + "…" : name, value: parseFloat(value.toFixed(4)) }));

  const rocData = roc_curve
    ? roc_curve.fpr.slice(0, 50).map((fpr, i) => ({
        fpr: parseFloat(fpr.toFixed(3)),
        tpr: parseFloat((roc_curve.tpr[i] ?? 0).toFixed(3)),
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Best model banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card border-accent/40 bg-accent/5"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20">
            <Trophy className="h-5 w-5 text-accent" />
          </div>
          <div>
            <p className="font-inter text-sm text-[var(--color-muted)]">Best Model</p>
            <p className="font-poppins text-lg font-bold text-[var(--color-text)]">{best_model}</p>
          </div>
          <div className="ml-auto text-right">
            {isClassification ? (
              <>
                <p className="font-poppins text-2xl font-bold gradient-text">
                  {((sortedModels[0]?.accuracy ?? 0) * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-[var(--color-muted)]">Accuracy</p>
              </>
            ) : (
              <>
                <p className="font-poppins text-2xl font-bold gradient-text">
                  {(sortedModels[0]?.r2 ?? 0).toFixed(4)}
                </p>
                <p className="text-xs text-[var(--color-muted)]">R² Score</p>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Results table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
        <h3 className="section-title text-base mb-4">Model Comparison</h3>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="px-3 py-2 text-left font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">#</th>
                <th className="px-3 py-2 text-left font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">Model</th>
                {isClassification ? (
                  <>
                    <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">Accuracy</th>
                    <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">Precision</th>
                    <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">Recall</th>
                    <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">F1 Score</th>
                  </>
                ) : (
                  <>
                    <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">RMSE</th>
                    <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">MAE</th>
                    <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">R²</th>
                  </>
                )}
                <th className="px-3 py-2 text-right font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">Time (s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {sortedModels.map((m: ModelResult, i) => (
                <motion.tr
                  key={m.model_name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`hover:bg-[var(--color-surface)] transition-colors ${m.model_name === best_model ? "bg-primary/5" : ""}`}
                >
                  <td className="px-3 py-2.5 text-[var(--color-muted)]">
                    {i === 0 ? <Trophy className="h-4 w-4 text-amber-400" /> : i + 1}
                  </td>
                  <td className="px-3 py-2.5 font-inter font-medium text-[var(--color-text)]">
                    {m.model_name}
                    {m.model_name === best_model && (
                      <span className="ml-2 badge-accent text-xs">Best</span>
                    )}
                  </td>
                  {isClassification ? (
                    <>
                      <td className="px-3 py-2.5 text-right font-medium text-[var(--color-text)]">
                        {m.accuracy !== undefined ? `${(m.accuracy * 100).toFixed(2)}%` : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[var(--color-muted)]">
                        {m.precision !== undefined ? `${(m.precision * 100).toFixed(2)}%` : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[var(--color-muted)]">
                        {m.recall !== undefined ? `${(m.recall * 100).toFixed(2)}%` : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[var(--color-muted)]">
                        {m.f1_score !== undefined ? `${(m.f1_score * 100).toFixed(2)}%` : "—"}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-3 py-2.5 text-right text-[var(--color-muted)]">{m.rmse?.toFixed(4) ?? "—"}</td>
                      <td className="px-3 py-2.5 text-right text-[var(--color-muted)]">{m.mae?.toFixed(4) ?? "—"}</td>
                      <td className="px-3 py-2.5 text-right font-medium text-[var(--color-text)]">{m.r2?.toFixed(4) ?? "—"}</td>
                    </>
                  )}
                  <td className="px-3 py-2.5 text-right text-[var(--color-muted)] flex items-center justify-end gap-1">
                    <Clock className="h-3 w-3" />{m.training_time}s
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Feature importance */}
      {featureData.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
          <h3 className="section-title text-base mb-4">
            {shap_values ? "SHAP Feature Importance" : "Feature Importance"}
          </h3>
          <ResponsiveContainer width="100%" height={Math.max(200, featureData.length * 28)}>
            <BarChart data={featureData} layout="vertical" margin={{ right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis type="number" tick={{ fontSize: 11, fill: "var(--color-muted)" }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "var(--color-muted)" }} width={110} />
              <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {featureData.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? "#4F46E5" : i < 3 ? "#7C3AED" : "#94A3B8"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* ROC Curve */}
      {rocData.length > 0 && roc_curve && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
          <h3 className="section-title text-base mb-1">ROC Curve</h3>
          <p className="text-sm text-[var(--color-muted)] mb-4">
            AUC = <span className="font-semibold text-primary">{roc_curve.auc}</span>
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={rocData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="fpr" label={{ value: "FPR", position: "insideBottomRight", offset: -5, style: { fill: "var(--color-muted)", fontSize: 11 } }} tick={{ fontSize: 10, fill: "var(--color-muted)" }} />
              <YAxis label={{ value: "TPR", angle: -90, position: "insideLeft", style: { fill: "var(--color-muted)", fontSize: 11 } }} tick={{ fontSize: 10, fill: "var(--color-muted)" }} />
              <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              <Line type="monotone" dataKey="tpr" stroke="#4F46E5" strokeWidth={2} dot={false} name="ROC" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Confusion matrix */}
      {confusion_matrix && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="card">
          <h3 className="section-title text-base mb-4">Confusion Matrix</h3>
          <div className="overflow-x-auto">
            <table className="mx-auto text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-xs text-[var(--color-muted)]" />
                  {confusion_matrix[0].map((_, j) => (
                    <th key={j} className="p-2 text-xs text-[var(--color-muted)] font-inter">Pred {j}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {confusion_matrix.map((row, i) => (
                  <tr key={i}>
                    <td className="p-2 text-xs text-[var(--color-muted)] font-inter font-medium">Act {i}</td>
                    {row.map((val, j) => (
                      <td key={j} className={`p-3 text-center font-semibold rounded-lg text-sm ${i === j ? "bg-primary text-white" : "bg-[var(--color-surface)] text-[var(--color-text)]"}`}>
                        {val.toLocaleString()}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
