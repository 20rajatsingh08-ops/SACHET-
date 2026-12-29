"use client";

import * as React from "react";
import { Film, RotateCcw, ScanSearch } from "lucide-react";
import { MEDIA_FILE_CONSTRAINTS } from "@/data/scanners";
import {
  MEDIA_MANDATORY_DISCLAIMERS,
  MEDIA_SCANNER_KINDS,
} from "@/data/media-scanner";
import { useMediaJobStream } from "@/hooks/useMediaJobStream";
import type { AsyncTransport } from "@/types/scanners";
import { Badge, Button, Card, Chip } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import {
  AsyncJobProgressBar,
  DropzoneCard,
  EvidenceDisclaimer,
} from "@/components/scanners/shared";
import { MediaFindingsPanel } from "./MediaFindingsPanel";
import { StreamNoticeBanner } from "./StreamNoticeBanner";
import { TransportModeSelector } from "./TransportModeSelector";

export function MediaScannerView() {
  const [kind, setKind] = React.useState<"image" | "audio" | "video">("image");
  const [transport, setTransport] = React.useState<AsyncTransport>("sse");
  const [file, setFile] = React.useState<File | null>(null);

  const stream = useMediaJobStream(transport);
  const constraints = MEDIA_FILE_CONSTRAINTS[kind];

  const isActive =
    stream.jobState === "queued" || stream.jobState === "running";

  const handleKindChange = (next: "image" | "audio" | "video") => {
    stream.reset();
    setKind(next);
    setFile(null);
  };

  const handleReset = () => {
    stream.reset();
    setFile(null);
  };

  const handleStart = () => {
    if (!file) return;
    void stream.start(file, kind, transport);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="purple" size="sm" dot>
          Synthetic Media Lab · Live Task Stream
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Media Scanner
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Screen images, audio notes, and video clips using swappable Polling,
          SSE, or WebSocket transport adapters with auto-fallback and tab-refresh resume.
        </p>
      </div>

      <Card variant="glass" padding="md" className="flex flex-col gap-5 border-border-default shadow-lg">
        {/* Media Kind Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div role="group" aria-label="Select media type" className="flex flex-wrap gap-2">
            {MEDIA_SCANNER_KINDS.map((option) => (
              <Chip
                key={option.id}
                active={kind === option.id}
                disabled={isActive}
                size="md"
                onClick={() => handleKindChange(option.id)}
              >
                {option.label}
              </Chip>
            ))}
          </div>

          <Badge variant="default" size="sm">
            Client Validation Active
          </Badge>
        </div>

        {/* Strict File Dropzone */}
        <DropzoneCard
          title={`Upload ${kind.charAt(0).toUpperCase() + kind.slice(1)} Sample`}
          file={file}
          onFileSelect={(next) => {
            setFile(next);
            if (!isActive) stream.reset();
          }}
          accept={constraints.accept}
          acceptLabel={constraints.acceptLabel}
          maxSizeMb={constraints.maxSizeMb}
          note={constraints.note}
          disabled={isActive}
        />

        {/* Async Transport Selector */}
        <TransportModeSelector
          selected={transport}
          onSelect={setTransport}
          disabled={isActive}
        />

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border-subtle pt-4">
          {(file || stream.jobState !== "idle") && !isActive && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              onClick={handleReset}
            >
              Reset
            </Button>
          )}
          {(stream.jobState === "canceled" ||
            stream.jobState === "failed" ||
            stream.jobState === "unknown") &&
            file && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleStart}
              >
                Retry Scan
              </Button>
            )}
          <Button
            type="button"
            variant="purple"
            size="md"
            isLoading={isActive}
            disabled={!file || isActive}
            leftIcon={<ScanSearch className="h-4 w-4" aria-hidden="true" />}
            onClick={handleStart}
          >
            {isActive ? "Processing..." : "Run Media Screening"}
          </Button>
        </div>
      </Card>

      {/* Degraded / Reconnect / Resumed Notices */}
      <StreamNoticeBanner
        degraded={stream.degraded}
        resumed={stream.resumed}
        reconnectAttempt={stream.reconnectAttempt}
        activeTransport={stream.activeTransport}
        preferredTransport={transport}
        canRetry={Boolean(file) && !isActive}
        onRetry={handleStart}
      />

      {/* Async Job Tracker */}
      {stream.jobState !== "idle" && (
        <AsyncJobProgressBar
          taskId={stream.taskId}
          transport={stream.activeTransport}
          state={stream.jobState}
          progress={stream.progress}
          message={stream.message}
          onCancel={isActive ? stream.cancel : undefined}
        />
      )}

      {/* Results or Initial Empty State + Mandatory Disclaimer */}
      {stream.result ? (
        <MediaFindingsPanel result={stream.result} />
      ) : (
        <div className="flex flex-col gap-4">
          {stream.jobState === "idle" && (
            <Card variant="default" padding="md">
              <EmptyState
                icon={<Film className="h-5 w-5 text-purple-300" aria-hidden="true" />}
                title="Drop an image, audio, or video file to begin"
                description="Invalid file extensions or oversized uploads are rejected on the client. Select Polling, SSE, or WebSocket to use the transport adapters."
              />
            </Card>
          )}
          <EvidenceDisclaimer
            title="Mandatory Single-Model Disclaimer"
            notes={MEDIA_MANDATORY_DISCLAIMERS}
          />
        </div>
      )}
    </div>
  );
}
