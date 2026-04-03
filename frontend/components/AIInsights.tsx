"use client";

import { motion } from "framer-motion";
import { Lightbulb, AlertTriangle, CheckCircle2, TrendingUp, Bot } from "lucide-react";
import type { AIInsights, ModelInsights } from "@/lib/types";

interface AIInsightsProps {
  insights: AIInsights | ModelInsights;
  type?: "dataset" | "model";
}

function isDatasetInsights(i: AIInsights | ModelInsights): i is AIInsights {
  return "data_issues" in i;
}

export default function AIInsightsPanel({ insights, type = "dataset" }: AIInsightsProps) {
  const isDataset = isDatasetInsights(insights);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
          <Bot className="h-4 w-4 text-white" />
        </div>
        <h3 className="font-poppins font-semibold text-[var(--color-text)]">
          AI {type === "dataset" ? "Dataset" : "Model"} Insights
        </h3>
      </div>

      {/* Summary */}
      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="card border-primary/20 bg-primary/5">
        <div className="flex gap-3">
          <Lightbulb className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-sm font-inter text-[var(--color-text)] leading-relaxed">
            {isDataset ? insights.summary : (insights as ModelInsights).model_summary}
          </p>
        </div>
      </motion.div>

      {/* AI narrative (if OpenAI available) */}
      {insights.ai_narrative && (
        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card border-accent/20 bg-accent/5">
          <div className="flex gap-3">
            <Bot className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-inter font-medium text-accent mb-1">AI Analysis</p>
              <p className="text-sm font-inter text-[var(--color-text)] leading-relaxed whitespace-pre-line">
                {insights.ai_narrative}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Dataset-specific sections */}
      {isDataset && (
        <>
          {(insights as AIInsights).data_issues.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <h4 className="font-inter font-semibold text-sm text-[var(--color-text)]">Data Issues Found</h4>
              </div>
              <ul className="space-y-2">
                {(insights as AIInsights).data_issues.map((issue, i) => (
                  <li key={i} className="flex gap-2 text-sm text-[var(--color-muted)]">
                    <span className="text-amber-400 flex-shrink-0">•</span>
                    {issue}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {(insights as AIInsights).feature_insights.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-4 w-4 text-primary" />
                <h4 className="font-inter font-semibold text-sm text-[var(--color-text)]">Feature Overview</h4>
              </div>
              <ul className="space-y-2">
                {(insights as AIInsights).feature_insights.map((fi, i) => (
                  <li key={i} className="text-sm text-[var(--color-muted)]">{fi}</li>
                ))}
              </ul>
            </motion.div>
          )}
        </>
      )}

      {/* Model-specific sections */}
      {!isDataset && (
        <>
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h4 className="font-inter font-semibold text-sm text-[var(--color-text)]">Performance Analysis</h4>
            </div>
            <p className="text-sm text-[var(--color-muted)]">{(insights as ModelInsights).performance_analysis}</p>
          </motion.div>
          {(insights as ModelInsights).top_features.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card">
              <h4 className="font-inter font-semibold text-sm text-[var(--color-text)] mb-2">Top Features</h4>
              <div className="flex flex-wrap gap-2">
                {(insights as ModelInsights).top_features.map((f) => (
                  <span key={f} className="badge-primary">{f}</span>
                ))}
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* Recommendations */}
      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="h-4 w-4 text-accent" />
          <h4 className="font-inter font-semibold text-sm text-[var(--color-text)]">Recommendations</h4>
        </div>
        <ul className="space-y-2">
          {(isDataset ? (insights as AIInsights).recommendations : (insights as ModelInsights).model_recommendations).map((rec, i) => (
            <li key={i} className="flex gap-2 text-sm text-[var(--color-muted)]">
              <span className="text-accent font-bold flex-shrink-0">{i + 1}.</span>
              {rec}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
