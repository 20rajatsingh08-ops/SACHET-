"use client";

import * as React from "react";
import { AlertTriangle, FileCheck2, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconBox } from "@/components/ui/IconBox";
import { FileConstraintBadge } from "./FileConstraintBadge";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface DropzoneCardProps {
  title: string;
  subtitle?: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  accept: string;
  acceptLabel: string;
  maxSizeMb: number;
  note?: string;
  disabled?: boolean;
  className?: string;
}

export function DropzoneCard({
  title,
  subtitle = "Files are validated locally before preview analysis.",
  file,
  onFileSelect,
  accept,
  acceptLabel,
  maxSizeMb,
  note,
  disabled = false,
  className,
}: DropzoneCardProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const validateFile = (candidate: File | null) => {
    setError(null);
    if (!candidate) {
      onFileSelect(null);
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (candidate.size > maxBytes) {
      setError(`File exceeds the ${maxSizeMb} MB limit (${formatSize(candidate.size)}).`);
      return;
    }

    const acceptTokens = accept
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    if (acceptTokens.length > 0 && !acceptTokens.includes("*/*")) {
      const lowerName = candidate.name.toLowerCase();
      const lowerMime = (candidate.type || "").toLowerCase();
      const matched = acceptTokens.some((token) =>
        token.startsWith(".")
          ? lowerName.endsWith(token)
          : token.endsWith("/*")
            ? lowerMime.startsWith(token.slice(0, -1))
            : lowerMime === token
      );
      if (!matched) {
        setError(`Unsupported file type. Allowed formats: ${acceptLabel}.`);
        return;
      }
    }

    onFileSelect(candidate);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    validateFile(event.dataTransfer.files?.[0] ?? null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div className={cn("flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-1 p-5", className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
          <p className="mt-0.5 text-xs text-text-muted">{subtitle}</p>
        </div>
        <FileConstraintBadge
          acceptLabel={acceptLabel}
          maxSizeMb={maxSizeMb}
          warning={Boolean(error)}
        />
      </div>

      {file ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border-cyan bg-cyan-softer p-4">
          <div className="flex min-w-0 items-center gap-3">
            <IconBox tone="cyan" size="md">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </IconBox>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-text-primary">
                {file.name}
              </p>
              <p className="font-mono text-[11px] text-text-muted">
                {formatSize(file.size)} · {file.type || "MIME unknown"}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => validateFile(null)}
            aria-label="Remove uploaded file"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-secondary transition-colors hover:border-border-danger hover:bg-danger-soft hover:text-danger-300 focus-ring cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={`Drop ${acceptLabel} file or press Enter to browse`}
          aria-disabled={disabled}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={handleKeyDown}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "dropzone-surface flex flex-col items-center justify-center rounded-xl px-5 py-9 text-center focus-ring",
            dragging && "dropzone-surface-active",
            error && "dropzone-surface-error",
            disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            disabled={disabled}
            onChange={(e) => validateFile(e.target.files?.[0] ?? null)}
            className="sr-only"
          />

          <IconBox tone={dragging ? "cyan" : "neutral"} size="lg">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </IconBox>
          <p className="mt-3 text-sm font-medium text-text-primary">
            Drag &amp; drop a file here, or{" "}
            <span className="text-cyan-300 underline decoration-border-cyan underline-offset-2">
              select from device
            </span>
          </p>
          {note && (
            <p className="mt-1 text-xs text-text-muted">{note}</p>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="file-limit-banner flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
