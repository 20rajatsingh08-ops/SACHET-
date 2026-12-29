import { FileQuestion } from "lucide-react";
import { BrandMark, ButtonLink, Card } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-bg-base px-4 py-12 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-hero-glow"
      />

      <Card variant="glass" padding="lg" className="relative z-10 w-full max-w-md border-border-default">
        <div className="mb-5 flex justify-center">
          <BrandMark size="md" />
        </div>

        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border-warning bg-warning-soft text-warning-400">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </span>

        <h1 className="mt-4 font-mono text-4xl font-bold text-text-primary">
          404
        </h1>
        <h2 className="mt-2 text-lg font-semibold text-text-primary">
          Page not found
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          The requested route does not exist or may have been moved.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="md">
            Back to Home
          </ButtonLink>
          <ButtonLink href="/dashboard" variant="secondary" size="md">
            Open Dashboard
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
