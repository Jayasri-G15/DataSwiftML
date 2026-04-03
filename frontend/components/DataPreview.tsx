"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DataPreview } from "@/lib/types";

interface DataPreviewProps {
  data: DataPreview;
}

const PAGE_SIZE = 20;

export default function DataPreviewTable({ data }: DataPreviewProps) {
  const [page, setPage] = useState(0);
  const { preview, total_rows } = data;
  const columns = preview.length > 0 ? Object.keys(preview[0]) : [];
  const currentRows = preview.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(preview.length / PAGE_SIZE);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--color-muted)] font-inter">
          Showing <span className="font-medium text-[var(--color-text)]">{preview.length}</span> of{" "}
          <span className="font-medium text-[var(--color-text)]">{total_rows.toLocaleString()}</span> rows
          &nbsp;•&nbsp;{columns.length} columns
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)] scrollbar-thin">
        <table className="w-full text-sm font-roboto">
          <thead className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
            <tr>
              <th className="px-4 py-3 text-left font-inter font-semibold text-xs text-[var(--color-muted)] uppercase tracking-wider w-12">#</th>
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 text-left font-inter font-semibold text-xs text-[var(--color-muted)] uppercase tracking-wider whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {currentRows.map((row, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
                className="hover:bg-[var(--color-surface)] transition-colors"
              >
                <td className="px-4 py-2.5 text-[var(--color-muted)] text-xs">
                  {page * PAGE_SIZE + i + 1}
                </td>
                {columns.map((col) => {
                  const val = row[col];
                  const display = val === "" || val === null || val === undefined ? (
                    <span className="italic text-[var(--color-muted)] opacity-50">—</span>
                  ) : (
                    String(val).length > 30 ? `${String(val).slice(0, 30)}…` : String(val)
                  );
                  return (
                    <td key={col} className="px-4 py-2.5 text-[var(--color-text)] max-w-[200px] truncate">
                      {display}
                    </td>
                  );
                })}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="btn-ghost py-1.5 px-3 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <span className="text-sm text-[var(--color-muted)]">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="btn-ghost py-1.5 px-3 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </motion.div>
  );
}
