"use client";

import { useEffect } from "react";
import { ButtonLink, Card } from "@/components/ui";
import { ErrorBanner } from "@/components/system";

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log sanitized error message only — never dump arbitrary user secrets
    console.error("App route error boundary:", error.name, error.digest ?? "no-digest");
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-base px-4 py-12">
      <Card variant="glass" padding="lg" className="w-full max-w-lg border-border-danger/50">
        <h1 className="mb-4 text-xl font-bold text-text-primary">
          Something went wrong
        </h1>

        <ErrorBanner
          title="Unexpected interface error"
          message="A runtime error occurred while rendering this view. You can retry safely without losing your session."
          onRetry={reset}
        />

        <div className="mt-5 flex flex-wrap gap-2.5">
          <ButtonLink href="/" variant="secondary" size="sm">
            Return Home
          </ButtonLink>
          <ButtonLink href="/dashboard" variant="outline" size="sm">
            Go to Dashboard
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
