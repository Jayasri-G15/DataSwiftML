import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/providers/ThemeProvider";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataSwiftML – AI-Powered AutoML Platform",
  description:
    "Transform raw datasets into actionable insights and predictive models with AI-powered AutoML.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  keywords: ["AutoML", "machine learning", "AI", "data science", "DataSwiftML"],
  authors: [{ name: "DataSwiftML" }],
  openGraph: {
    title: "DataSwiftML",
    description: "AI-powered AutoML platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body>
        <ThemeProvider>
          <Header />
          <main className="min-h-screen pt-16">{children}</main>
          <Toaster
            position="top-right"
            toastOptions={{
              className:
                "!bg-[var(--color-surface)] !text-[var(--color-text)] !border !border-[var(--color-border)] !shadow-lg",
              duration: 4000,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
