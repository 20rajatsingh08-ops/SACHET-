import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthAssuranceStrip } from "@/components/auth";
import { BrandMark } from "@/components/ui";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="auth-shell relative flex min-h-screen flex-col overflow-hidden">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {/* Subtle radial glow backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-hero-glow"
      />

      {/* Minimal Auth Top Header */}
      <header className="relative z-[var(--z-content)] flex w-full items-center justify-between px-4 py-5 sm:px-8">
        <Link href="/" className="rounded-lg focus-ring">
          <BrandMark size="md" />
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-1/75 px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Home
        </Link>
      </header>

      {/* Centered Auth / Onboarding Slot */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-[var(--z-content)] flex flex-1 flex-col items-center justify-center px-4 py-6 outline-none sm:px-6"
      >
        {children}
      </main>

      {/* Security Assurance Footer Strip */}
      <footer className="relative z-[var(--z-content)] flex justify-center px-4 pt-4 pb-8 sm:px-6">
        <AuthAssuranceStrip />
      </footer>
    </div>
  );
}
