"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import FileUpload from "@/components/FileUpload";
import DataPreviewTable from "@/components/DataPreview";
import LoadingSpinner from "@/components/LoadingSpinner";
import type { DatasetMeta, DataPreview } from "@/lib/types";
import { previewDataset } from "@/lib/api";
import { useAppStore } from "@/lib/hooks";
import ChatBot from "@/components/ChatBot";

export default function UploadPage() {
  const router = useRouter();
  const [preview, setPreview] = useState<DataPreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const datasetMeta = useAppStore((s) => s.datasetMeta);

  const handleUploadSuccess = async (meta: DatasetMeta) => {
    setLoadingPreview(true);
    try {
      const data = await previewDataset(meta.dataset_id, 50);
      setPreview(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPreview(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        {/* Back */}
        <Link href="/dashboard" className="btn-ghost mb-6 -ml-2 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="section-title text-3xl">Upload Dataset</h1>
          <p className="section-subtitle mt-1">Supports CSV, Excel, JSON, and Parquet files up to 1000 MB</p>
        </motion.div>

        <div className="mt-8">
          <FileUpload onSuccess={handleUploadSuccess} />
        </div>

        {loadingPreview && (
          <div className="mt-8 flex justify-center">
            <LoadingSpinner size="lg" text="Loading preview..." />
          </div>
        )}

        {preview && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <div className="flex items-center gap-2 mb-4">
              <Eye className="h-5 w-5 text-primary" />
              <h2 className="font-poppins font-semibold text-[var(--color-text)] text-lg">Data Preview</h2>
            </div>
            <DataPreviewTable data={preview} />
          </motion.div>
        )}

        {datasetMeta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap gap-4 justify-end"
          >
            <Link href="/profiling">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary"
              >
                Continue to Profiling <ArrowRight className="h-4 w-4" />
              </motion.button>
            </Link>
          </motion.div>
        )}
      </div>
      <ChatBot />
    </>
  );
}
