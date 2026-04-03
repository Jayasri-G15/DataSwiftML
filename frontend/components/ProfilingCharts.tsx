"use client";

import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, ScatterChart, Scatter, Legend, LineChart, Line,
} from "recharts";
import type { ProfilingData } from "@/lib/types";

interface ProfilingChartsProps {
  data: ProfilingData;
}

const COLORS = ["#4F46E5", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"];

export default function ProfilingCharts({ data }: ProfilingChartsProps) {
  const { missing_values, distributions, categorical_top_values, correlation, basic, columns } = data;

  // Missing values chart data
  const missingData = Object.entries(missing_values)
    .map(([col, count]) => ({ column: col.length > 15 ? col.slice(0, 15) + "…" : col, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  // Correlation pairs for heatmap (simplified)
  const corrCols = Object.keys(correlation).slice(0, 8);
  const corrData = corrCols.map((row) => {
    const entry: Record<string, string | number> = { col: row.length > 10 ? row.slice(0, 10) + "…" : row };
    corrCols.forEach((c) => {
      entry[c] = parseFloat((correlation[row]?.[c] ?? 0).toFixed(2));
    });
    return entry;
  });

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Rows", value: basic.rows.toLocaleString() },
          { label: "Columns", value: basic.columns },
          { label: "Duplicates", value: basic.duplicates },
          { label: "Memory (MB)", value: basic.memory_mb },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card text-center"
          >
            <p className="font-poppins text-2xl font-bold text-primary">{stat.value}</p>
            <p className="text-xs font-inter text-[var(--color-muted)] mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Missing values */}
      {missingData.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
          <h3 className="font-poppins font-semibold text-[var(--color-text)] mb-4">Missing Values by Column</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={missingData} margin={{ top: 5, right: 10, bottom: 30, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="column" tick={{ fontSize: 11, fill: "var(--color-muted)" }} angle={-30} textAnchor="end" />
              <YAxis tick={{ fontSize: 11, fill: "var(--color-muted)" }} />
              <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              <Bar dataKey="count" name="Missing Count" radius={[4, 4, 0, 0]}>
                {missingData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Distributions */}
      {Object.entries(distributions).slice(0, 6).map(([col, dist], idx) => (
        <motion.div
          key={col}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + idx * 0.1 }}
          className="card"
        >
          <h3 className="font-poppins font-semibold text-[var(--color-text)] mb-3">
            Distribution: <span className="gradient-text">{col}</span>
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dist.bins.map((b, i) => ({ bin: b.toFixed(2), count: dist.counts[i] }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="bin" tick={{ fontSize: 10, fill: "var(--color-muted)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--color-muted)" }} />
              <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              <Bar dataKey="count" fill="#4F46E5" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      ))}

      {/* Categorical top values */}
      {Object.entries(categorical_top_values).slice(0, 4).map(([col, vals], idx) => (
        <motion.div
          key={col}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 + idx * 0.1 }}
          className="card"
        >
          <h3 className="font-poppins font-semibold text-[var(--color-text)] mb-3">
            Top Values: <span className="gradient-text">{col}</span>
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={vals.labels.map((l, i) => ({ label: String(l).length > 12 ? String(l).slice(0, 12) + "…" : l, count: vals.counts[i] }))}
              layout="vertical"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "var(--color-muted)" }} />
              <YAxis dataKey="label" type="category" tick={{ fontSize: 10, fill: "var(--color-muted)" }} width={90} />
              <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              <Bar dataKey="count" fill="#22C55E" radius={[0, 4, 4, 0]}>
                {vals.labels.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      ))}

      {/* Column stats table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="card">
        <h3 className="font-poppins font-semibold text-[var(--color-text)] mb-4">Column Statistics</h3>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Column", "Type", "Missing %", "Unique", "Mean", "Std", "Min", "Max"].map((h) => (
                  <th key={h} className="px-3 py-2 text-left font-inter font-semibold text-xs text-[var(--color-muted)] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {columns.map((col) => (
                <tr key={col.name} className="hover:bg-[var(--color-surface)] transition-colors">
                  <td className="px-3 py-2 font-medium text-[var(--color-text)] max-w-[120px] truncate">{col.name}</td>
                  <td className="px-3 py-2"><span className="badge badge-primary">{col.dtype}</span></td>
                  <td className="px-3 py-2 text-[var(--color-muted)]">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-[var(--color-border)]">
                        <div className="h-full rounded-full bg-red-400" style={{ width: `${Math.min(col.missing_pct, 100)}%` }} />
                      </div>
                      {col.missing_pct}%
                    </div>
                  </td>
                  <td className="px-3 py-2 text-[var(--color-muted)]">{col.unique.toLocaleString()}</td>
                  <td className="px-3 py-2 text-[var(--color-muted)]">{col.mean?.toFixed(2) ?? "—"}</td>
                  <td className="px-3 py-2 text-[var(--color-muted)]">{col.std?.toFixed(2) ?? "—"}</td>
                  <td className="px-3 py-2 text-[var(--color-muted)]">{col.min?.toFixed(2) ?? "—"}</td>
                  <td className="px-3 py-2 text-[var(--color-muted)]">{col.max?.toFixed(2) ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
