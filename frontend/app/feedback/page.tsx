"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, Star, CheckCircle2, MessageSquare } from "lucide-react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { submitFeedback } from "@/lib/api";
import ChatBot from "@/components/ChatBot";

const MIN_FEEDBACK_MESSAGE_LENGTH = 5;

export default function FeedbackPage() {
  const [form, setForm] = useState({ name: "", email: "", category: "general", message: "" });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < MIN_FEEDBACK_MESSAGE_LENGTH) {
      toast.error(`Message must be at least ${MIN_FEEDBACK_MESSAGE_LENGTH} characters.`);
      return;
    }
    setLoading(true);
    try {
      await submitFeedback({ ...form, rating: rating || undefined });
      setDone(true);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail;
        toast.error(typeof detail === "string" ? detail : "Failed to submit feedback. Please try again.");
      } else {
        toast.error("Failed to submit feedback. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
        <Link href="/" className="btn-ghost mb-6 -ml-2 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary">
              <MessageSquare className="h-5 w-5 text-white" />
            </div>
            <h1 className="section-title text-3xl">Share Feedback</h1>
          </div>
          <p className="font-inter text-[var(--color-muted)]">
            We read every message. Let us know how we can make DataSwiftML better.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card text-center py-16"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-accent/15">
                <CheckCircle2 className="h-9 w-9 text-accent" />
              </div>
              <h2 className="font-poppins text-2xl font-bold text-[var(--color-text)] mb-2">
                Thank you, {form.name.split(" ")[0]}!
              </h2>
              <p className="font-inter text-[var(--color-muted)] mb-8">
                Your feedback has been submitted. We appreciate you taking the time.
              </p>
              <div className="flex justify-center gap-3 flex-wrap">
                <Link href="/dashboard">
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="btn-primary">
                    Go to Dashboard
                  </motion.button>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={() => { setDone(false); setForm({ name: "", email: "", category: "general", message: "" }); setRating(0); }}
                  className="btn-ghost"
                >
                  Send Another
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleSubmit}
              className="card space-y-5"
            >
              {/* Name + Email */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                    Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Jane Doe"
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                    Email <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="jane@example.com"
                    className="input-field w-full"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="general">General</option>
                  <option value="bug">Bug Report</option>
                  <option value="feature">Feature Request</option>
                  <option value="performance">Performance</option>
                  <option value="ui">UI / Design</option>
                </select>
              </div>

              {/* Star Rating */}
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                  Overall Rating <span className="text-[var(--color-muted)] text-xs">(optional)</span>
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <motion.button
                      key={star}
                      type="button"
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => setRating(star)}
                      className="p-0.5 focus:outline-none"
                    >
                      <Star
                        className={`h-7 w-7 transition-colors ${
                          (hover || rating) >= star ? "text-amber-400 fill-amber-400" : "text-[var(--color-border)]"
                        }`}
                      />
                    </motion.button>
                  ))}
                  {rating > 0 && (
                    <span className="ml-2 self-center text-sm text-[var(--color-muted)]">
                      {["", "Poor", "Fair", "Good", "Great", "Excellent"][rating]}
                    </span>
                  )}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                  Message <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your experience, report a bug, or suggest a feature…"
                  rows={5}
                  className="input-field w-full resize-none"
                />
                <p className="text-xs text-[var(--color-muted)] mt-1">
                  {form.message.length} characters (minimum {MIN_FEEDBACK_MESSAGE_LENGTH})
                </p>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="btn-primary w-full py-3 text-base justify-center disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Submitting…
                  </span>
                ) : (
                  <span className="flex items-center gap-2 justify-center">
                    <Send className="h-4 w-4" /> Submit Feedback
                  </span>
                )}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      <ChatBot />
    </>
  );
}
