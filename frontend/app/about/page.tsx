"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BrainCircuit, Zap, Shield, Globe, Code2, Database, Cpu,
  ArrowLeft, ArrowRight,
} from "lucide-react";
import ChatBot from "@/components/ChatBot";

const TECH_STACK = [
  {
    category: "Frontend",
    summary: "Next.js, React, TypeScript",
    icon: Globe,
    color: "text-blue-400 bg-blue-500/10",
  },
  {
    category: "Backend",
    summary: "FastAPI, Python, Celery",
    icon: Code2,
    color: "text-green-400 bg-green-500/10",
  },
  {
    category: "ML Engine",
    summary: "Scikit-learn, XGBoost, SHAP",
    icon: Cpu,
    color: "text-primary bg-primary/10",
  },
  {
    category: "AI Layer",
    summary: "OpenAI, LangChain, fallback rules",
    icon: BrainCircuit,
    color: "text-purple-400 bg-purple-500/10",
  },
  {
    category: "Data Engine",
    summary: "Pandas, Dask, multi-format support",
    icon: Database,
    color: "text-amber-400 bg-amber-500/10",
  },
];

const FUTURE = [
  "Neural network support (PyTorch / TensorFlow)",
  "Real-time streaming data with Kafka",
  "Model registry and versioning",
  "Automated retraining pipelines",
  "Multi-user workspaces with SSO",
  "Custom model deployment (Docker / Kubernetes)",
  "Time-series forecasting module",
  "NLP / text classification module",
];

export default function AboutPage() {
  return (
    <>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <Link href="/" className="btn-ghost mb-6 -ml-2 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary shadow-xl shadow-primary/30">
            <BrainCircuit className="h-9 w-9 text-white" />
          </div>
          <h1 className="section-title text-4xl">About DataSwiftML</h1>
          <p className="mt-4 text-lg font-inter text-[var(--color-muted)] max-w-2xl mx-auto leading-relaxed">
            DataSwiftML is a production-ready, AI-powered AutoML platform that empowers data scientists and
            analysts to build, evaluate, and export machine learning models with zero boilerplate.
          </p>
        </motion.div>

        {/* Mission */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="card border-primary/20 mb-12"
        >
          <h2 className="font-poppins text-xl font-bold text-[var(--color-text)] mb-3">Our Mission</h2>
          <p className="font-inter text-[var(--color-muted)] leading-relaxed">
            We believe that building a predictive model should take minutes, not weeks. By combining a clean UI,
            powerful ML algorithms, SHAP explainability, and AI-generated insights — DataSwiftML removes the
            friction from the entire AutoML workflow, from raw CSV to production .pkl file.
          </p>
        </motion.div>

        {/* Tech stack */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <h2 className="section-title text-xl mb-4">Tech Stack</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TECH_STACK.map((cat, i) => (
              <motion.div
                key={cat.category}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="card p-4"
              >
                <div className={`mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg ${cat.color}`}>
                  <cat.icon className="h-4 w-4" />
                </div>
                <h3 className="font-poppins font-semibold text-base text-[var(--color-text)] mb-1.5">{cat.category}</h3>
                <p className="text-sm text-[var(--color-muted)]">{cat.summary}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Architecture */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 card"
        >
          <h2 className="font-poppins text-xl font-bold text-[var(--color-text)] mb-4">Clean Architecture</h2>
          <div className="grid sm:grid-cols-3 gap-4 text-sm font-mono">
            {[
              { dir: "/frontend", desc: "Next.js App Router UI" },
              { dir: "/backend", desc: "FastAPI REST API" },
              { dir: "/ml_engine", desc: "Trainer + Evaluator + SHAP" },
              { dir: "/ai_engine", desc: "Insights + ChatBot" },
              { dir: "/data_engine", desc: "Loader + Processor" },
              { dir: "/models", desc: "Trained model artifacts" },
            ].map((item) => (
              <div key={item.dir} className="flex gap-3 p-3 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)]">
                <span className="text-primary font-semibold">{item.dir}</span>
                <span className="text-[var(--color-muted)]">→ {item.desc}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Future */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 card"
        >
          <h2 className="font-poppins text-xl font-bold text-[var(--color-text)] mb-4">
            🚀 Future Improvements
          </h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {FUTURE.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
                <ArrowRight className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </motion.div>

        <div className="mt-12 text-center">
          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="btn-primary text-base py-3.5 px-8"
            >
              Try DataSwiftML <ArrowRight className="h-5 w-5" />
            </motion.button>
          </Link>
        </div>
      </div>
      <ChatBot />
    </>
  );
}
