"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, X, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";
import LoadingSpinner from "./LoadingSpinner";
import ErrorAlert from "./ErrorAlert";
import { uploadFile } from "@/lib/api";
import type { DatasetMeta } from "@/lib/types";
import { useAppStore } from "@/lib/hooks";

const ACCEPTED: Record<string, string[]> = {
  "text/csv": [".csv"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  "application/vnd.ms-excel": [".xls"],
  "application/json": [".json"],
  "application/octet-stream": [".parquet"],
};

interface FileUploadProps {
  onSuccess?: (meta: DatasetMeta) => void;
}

export default function FileUpload({ onSuccess }: FileUploadProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<DatasetMeta | null>(null);
  const setDataset = useAppStore((s) => s.setDataset);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!acceptedFiles.length) return;
    const file = acceptedFiles[0];
    setError(null);
    setLoading(true);
    try {
      const meta = await uploadFile(file);
      setUploaded(meta);
      setDataset(meta.dataset_id, meta);
      onSuccess?.(meta);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string | string[] } } })?.response?.data?.detail;
      setError(Array.isArray(msg) ? msg.join(", ") : (msg as string) || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [onSuccess, setDataset]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    maxSize: 1000 * 1024 * 1024,
    disabled: loading,
  });

  const rejectionError = fileRejections[0]?.errors[0]?.message;

  return (
    <div className="w-full space-y-4">
      <AnimatePresence>
        {(error || rejectionError) && (
          <ErrorAlert message={error || rejectionError || "Invalid file"} onClose={() => setError(null)} />
        )}
      </AnimatePresence>

      {uploaded ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card border-accent/30 bg-accent/5"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20">
              <CheckCircle2 className="h-6 w-6 text-accent" />
            </div>
            <div className="flex-1">
              <p className="font-inter font-semibold text-[var(--color-text)]">Upload Successful!</p>
              <p className="text-sm text-[var(--color-muted)] mt-1">{uploaded.filename}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <span className="badge-primary">
                  {uploaded.rows.toLocaleString()} rows
                </span>
                <span className="badge-primary">
                  {uploaded.columns} columns
                </span>
                <span className="badge-accent">
                  {(uploaded.size_bytes / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            </div>
            <button
              onClick={() => setUploaded(null)}
              className="text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      ) : (
        <div
          {...getRootProps()}
          className={clsx(
            "relative flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-12 cursor-pointer transition-all duration-200",
            isDragActive
              ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
              : "border-[var(--color-border)] hover:border-primary/50 hover:bg-[var(--color-surface)]",
            !loading && "hover:scale-[1.005]",
            loading && "opacity-60 cursor-not-allowed"
          )}
        >
          <input {...getInputProps()} />

          {loading ? (
            <LoadingSpinner size="lg" text="Uploading and validating..." />
          ) : (
            <>
              <motion.div
                animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary shadow-lg shadow-primary/30"
              >
                <UploadCloud className="h-8 w-8 text-white" />
              </motion.div>

              <div className="text-center">
                <p className="font-poppins text-lg font-semibold text-[var(--color-text)]">
                  {isDragActive ? "Drop your file here" : "Drag & Drop your dataset"}
                </p>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  or{" "}
                  <span className="text-primary font-medium underline underline-offset-2">browse files</span>
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {["CSV", "Excel", "JSON", "Parquet"].map((fmt) => (
                  <span key={fmt} className="badge border border-[var(--color-border)] text-[var(--color-muted)] bg-[var(--color-surface)]">
                    <FileText className="h-3 w-3 mr-1" />
                    {fmt}
                  </span>
                ))}
              </div>

              <p className="text-xs text-[var(--color-muted)]">Maximum file size: 1000 MB</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
