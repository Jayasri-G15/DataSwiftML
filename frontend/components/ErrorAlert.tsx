"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { clsx } from "clsx";

type AlertVariant = "error" | "success" | "warning" | "info";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  message: string | string[];
  onClose?: () => void;
  className?: string;
}

const variants: Record<AlertVariant, { icon: React.ElementType; colors: string }> = {
  error: {
    icon: XCircle,
    colors: "border-red-500/30 bg-red-500/10 text-red-400 dark:text-red-300",
  },
  success: {
    icon: CheckCircle2,
    colors: "border-accent/30 bg-accent/10 text-accent-600 dark:text-green-300",
  },
  warning: {
    icon: AlertTriangle,
    colors: "border-yellow-500/30 bg-yellow-500/10 text-yellow-500",
  },
  info: {
    icon: Info,
    colors: "border-primary/30 bg-primary/10 text-primary",
  },
};

export default function ErrorAlert({ variant = "error", title, message, onClose, className }: AlertProps) {
  const { icon: Icon, colors } = variants[variant];
  const messages = Array.isArray(message) ? message : [message];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className={clsx("relative flex gap-3 rounded-xl border p-4", colors, className)}
      >
        <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          {title && <p className="font-inter font-semibold text-sm mb-1">{title}</p>}
          {messages.map((m, i) => (
            <p key={i} className="text-sm leading-relaxed">{m}</p>
          ))}
        </div>
        {onClose && (
          <button onClick={onClose} className="flex-shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors">
            <X className="h-4 w-4" />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
