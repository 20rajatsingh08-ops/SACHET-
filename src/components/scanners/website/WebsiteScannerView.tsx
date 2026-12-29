"use client";

import * as React from "react";
import { Globe } from "lucide-react";
import {
  buildMockWebsiteResult,
  type ExtendedWebsiteResult,
} from "@/data/website-scanner";
import type { AsyncJobState } from "@/types/scanners";
import { Badge, Card } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { AsyncJobProgressBar } from "@/components/scanners/shared";
import { UrlInputCard } from "./UrlInputCard";
import { WebsiteScanResults } from "./WebsiteScanResults";

export function WebsiteScannerView() {
  const [url, setUrl] = React.useState("");
  const [jobState, setJobState] = React.useState<AsyncJobState>("idle");
  const [progress, setProgress] = React.useState(0);
  const [statusMessage, setStatusMessage] = React.useState("");
  const [taskId, setTaskId] = React.useState("web_pending");
  const [result, setResult] = React.useState<ExtendedWebsiteResult | null>(null);

  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  const handleClear = () => {
    clearTimers();
    setUrl("");
    setJobState("idle");
    setProgress(0);
    setStatusMessage("");
    setResult(null);
  };

  const handleCancel = () => {
    clearTimers();
    setJobState("canceled");
    setStatusMessage("Website scan canceled before completion.");
  };

  const handleScan = () => {
    clearTimers();
    const mock = buildMockWebsiteResult(url);
    setTaskId(mock.taskId);
    setResult(null);
    setJobState("running");
    setProgress(25);
    setStatusMessage("Normalizing URL & redacting sensitive query tokens...");

    timersRef.current.push(
      setTimeout(() => {
        setProgress(60);
        setStatusMessage("Inspecting DNS/RDAP age & redirect chain hops...");
      }, 550),
      setTimeout(() => {
        setProgress(88);
        setStatusMessage("Checking lookalike brand similarity & TLS caveat...");
      }, 1100),
      setTimeout(() => {
        setProgress(100);
        setJobState("complete");
        setStatusMessage("Website analysis preview ready.");
        setResult(mock);
      }, 1600)
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="cyan" size="sm" dot>
          Dedicated Scanner · URL Intelligence
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Website Scanner
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Preview URL normalization, redirect-chain hops, DNS/RDAP age, and
          lookalike impersonation checks with explicit unknowns and safer alternatives.
        </p>
      </div>

      <UrlInputCard
        value={url}
        isRunning={jobState === "running"}
        onChange={(next) => {
          setUrl(next);
          if (jobState !== "running") setResult(null);
        }}
        onSubmit={handleScan}
        onClear={handleClear}
      />

      {jobState !== "idle" && (
        <AsyncJobProgressBar
          taskId={taskId}
          transport="sse"
          state={jobState}
          progress={progress}
          message={statusMessage}
          onCancel={jobState === "running" ? handleCancel : undefined}
        />
      )}

      {result ? (
        <WebsiteScanResults result={result} />
      ) : (
        jobState === "idle" && (
          <Card variant="default" padding="md">
            <EmptyState
              icon={<Globe className="h-5 w-5 text-cyan-300" aria-hidden="true" />}
              title="Enter a URL or select a sample above"
              description="Query tokens are masked locally before preview display. Results always separate Risk Level, Confidence, and Unknown/Unverified blocks."
            />
          </Card>
        )
      )}
    </div>
  );
}
