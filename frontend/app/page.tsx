"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, UploadCloud, BarChart2, Cpu, Download, BrainCircuit, Zap, Shield, Globe } from "lucide-react";
import ChatBot from "@/components/ChatBot";

const STEPS = [
  { icon: UploadCloud, title: "Upload", desc: "CSV, Excel, JSON, Parquet — drag & drop supported", color: "bg-blue-500/20 text-blue-400" },
  { icon: BarChart2, title: "Profiling", desc: "Auto-profile datasets with AI-generated explanations", color: "bg-purple-500/20 text-purple-400" },
  { icon: Cpu, title: "AutoML", desc: "Train 11+ models + TPOT AutoML pipeline in one click", color: "bg-primary/20 text-primary" },
  { icon: Download, title: "Download", desc: "Best model .pkl, TPOT pipeline & AI PDF report", color: "bg-accent/20 text-accent" },
];

const FEATURES = [
  { icon: BrainCircuit, title: "AI-Powered Insights", desc: "OpenAI-backed explanations and data quality analysis" },
  { icon: Zap, title: "Lightning Fast", desc: "Async FastAPI backend with Dask for large datasets" },
  { icon: Shield, title: "Production Ready", desc: "Clean architecture with SHAP explainability" },
  { icon: Globe, title: "Full Transparency", desc: "Model comparison tables, ROC curves, confusion matrices" },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};
const itemVariants = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

export default function HomePage() {
  return (
    <>
      <div className="relative overflow-hidden">
        {/* Glow effects */}
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -top-20 right-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

        {/* Hero */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-24 pb-20 text-center">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative mx-auto mb-6 h-28 w-28 sm:h-32 sm:w-32">
              <Image
                src="/logo.png"
                alt="DataSwiftML logo"
                fill
                priority
                sizes="128px"
                className="object-contain"
              />
            </div>
            <h1 className="font-poppins text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight">
              From Raw Data to<br />
              <span className="gradient-text">Predictive Models</span>
            </h1>
            <p className="mt-6 mx-auto max-w-2xl text-lg sm:text-xl font-inter text-[var(--color-muted)] leading-relaxed">
              DataSwiftML is an AI-powered AutoML platform that converts raw datasets into actionable insights and
              production-ready predictive models — in minutes, not weeks.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary text-base py-3.5 px-8 shadow-2xl shadow-primary/30"
                >
                  Get Started Free <ArrowRight className="h-5 w-5" />
                </motion.button>
              </Link>
              <Link href="/about">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-ghost border border-[var(--color-border)] py-3.5 px-8"
                >
                  Learn More
                </motion.button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto"
          >
            {[
              { label: "Models Supported", value: "11+" },
              { label: "File Formats", value: "4" },
              { label: "Max File Size", value: "1000MB" },
              { label: "AI Powered", value: "Yes" },
            ].map((stat) => (
              <div key={stat.label} className="card text-center">
                <p className="font-poppins text-3xl font-bold gradient-text">{stat.value}</p>
                <p className="text-xs font-inter text-[var(--color-muted)] mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </section>

        {/* Workflow */}
        <section className="py-20 bg-[var(--color-surface)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <motion.div
              initial={false}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="section-title text-3xl">How It Works</h2>
              <p className="section-subtitle text-base mt-2">Four simple steps to your predictive model</p>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial={false}
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {STEPS.map((step, i) => (
                <motion.div key={step.title} variants={itemVariants} className="card-hover text-center">
                  <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${step.color}`}>
                    <step.icon className="h-7 w-7" />
                  </div>
                  <div className="absolute -top-3 -right-3 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white text-xs font-bold font-poppins hidden">
                    {i + 1}
                  </div>
                  <h3 className="font-poppins font-semibold text-[var(--color-text)] text-lg">{i + 1}. {step.title}</h3>
                  <p className="mt-2 text-sm font-inter text-[var(--color-muted)] leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="section-title text-3xl mb-4">
                  Enterprise-grade AutoML<br />
                  <span className="gradient-text">in your browser</span>
                </h2>
                <p className="font-inter text-[var(--color-muted)] leading-relaxed mb-8">
                  DataSwiftML combines powerful ML models, AI-driven insights, and a polished UI so that data
                  scientists and business analysts alike can get results fast.
                </p>
                <div className="space-y-4">
                  {FEATURES.map((f) => (
                    <div key={f.title} className="flex gap-4">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <f.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-inter font-semibold text-sm text-[var(--color-text)]">{f.title}</p>
                        <p className="text-sm text-[var(--color-muted)]">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={false}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="card p-0 overflow-hidden border-primary/20">
                  <div className="bg-gradient-dark p-6 border-b border-[var(--color-border)]">
                    <div className="flex gap-2 mb-4">
                      <div className="h-3 w-3 rounded-full bg-red-400" />
                      <div className="h-3 w-3 rounded-full bg-amber-400" />
                      <div className="h-3 w-3 rounded-full bg-accent" />
                    </div>
                    <p className="font-mono text-xs text-accent">Model Training Results</p>
                  </div>
                  <div className="p-6 bg-dark-bg font-mono text-xs space-y-2">
                    {[
                      { name: "Random Forest", acc: "94.2%" },
                      { name: "XGBoost", acc: "93.8%" },
                      { name: "LightGBM", acc: "93.1%" },
                      { name: "Gradient Boosting", acc: "91.5%" },
                    ].map((m) => (
                      <div key={m.name} className="flex justify-between">
                        <span className="text-dark-muted">{m.name}</span>
                        <span className="text-accent font-semibold">{m.acc}</span>
                      </div>
                    ))}
                    <div className="mt-4 pt-4 border-t border-dark-border flex justify-between">
                      <span className="text-amber-400">🏆 Best Model:</span>
                      <span className="text-white font-semibold">Random Forest</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-[var(--color-surface)]">
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto max-w-2xl px-4 text-center"
          >
            <h2 className="font-poppins text-3xl font-bold text-[var(--color-text)] mb-4">
              Ready to build your first model?
            </h2>
            <p className="text-[var(--color-muted)] font-inter mb-8">
              Upload your dataset and have predictions running in under 5 minutes.
            </p>
            <Link href="/upload">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary text-base py-4 px-10 shadow-2xl shadow-primary/30"
              >
                Start Now — it&apos;s free <ArrowRight className="h-5 w-5" />
              </motion.button>
            </Link>
          </motion.div>
        </section>
      </div>
      <ChatBot />
    </>
  );
}
