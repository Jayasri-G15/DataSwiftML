"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { clsx } from "clsx";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "About", href: "/about" },
  { label: "Feedback", href: "/feedback" },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-[var(--color-border)]
                 bg-[var(--color-bg)]/80 backdrop-blur-md shadow-sm"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative h-12 w-12 overflow-hidden rounded-lg ring-1 ring-primary/30 shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform">
            <Image
              src="/logo.png"
              alt="DataSwiftML logo"
              fill
              priority
              sizes="48px"
              className="object-contain scale-125"
            />
          </div>
          <span className="font-poppins text-lg font-bold gradient-text">DataSwiftML</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "px-4 py-2 rounded-lg text-sm font-inter font-medium transition-all duration-200",
                pathname === link.href
                  ? "bg-primary text-white shadow-lg shadow-primary-500/25"
                  : "text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-border)]"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/dashboard" className="hidden md:block btn-primary text-sm py-2 px-4">
            Get Started
          </Link>
          {/* Mobile hamburger */}
          <button
            className="md:hidden btn-ghost p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-bg)] px-4 pb-4"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                "block py-3 text-sm font-inter font-medium border-b border-[var(--color-border)] last:border-0",
                pathname === link.href ? "text-primary" : "text-[var(--color-muted)]"
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/dashboard" className="btn-primary mt-3 w-full justify-center" onClick={() => setMobileOpen(false)}>
            Get Started
          </Link>
        </motion.div>
      )}
    </motion.header>
  );
}
