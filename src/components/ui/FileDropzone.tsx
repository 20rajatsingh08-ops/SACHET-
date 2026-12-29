"use client";

import * as React from "react";
import { FileCheck2, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconBox } from "./IconBox";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface FileDropzoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  accept: string;
  acceptLabel: string;
  maxSizeMb: number;
  disabled?: boolean;
  className?: string;
}

export function FileDropzone({
  file,
  onFileSelect,
  accept,
  acceptLabel,
  maxSizeMb,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);

  const validateAndSelect = (selected: File | null) => {
    setLocalError(null);
    if (!selected) {
      onFileSelect(null);
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (selected.size > maxBytes) {
      setLocalError(
        `File exceeds the ${maxSizeMb} MB client-side preview limit.`
      );
      return;
    }

    onFileSelect(selected);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0] ?? null;
    validateAndSelect(dropped);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  if (file) {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border border-border-cyan bg-cyan-softer p-4",
          className
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <IconBox tone="cyan" size="md">
            <FileCheck2 className="h-5 w-5" aria-hidden="true" />
          </IconBox>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text-primary">
              {file.name}
            </p>
            <p className="font-mono text-[11px] text-text-muted">
              {formatFileSize(file.size)} · {file.type || "Unverified MIME"}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => validateAndSelect(null)}
          aria-label="Remove selected file"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-secondary transition-colors hover:border-border-danger hover:bg-danger-soft hover:text-danger-300 focus-ring cursor-pointer disabled:opacity-50"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Upload ${acceptLabel} file`}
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
          "dropzone-surface flex flex-col items-center justify-center rounded-xl px-5 py-8 text-center focus-ring",
          dragging && "dropzone-surface-active",
          localError && "dropzone-surface-error",
          disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={(e) => validateAndSelect(e.target.files?.[0] ?? null)}
          className="sr-only"
        />

        <IconBox tone={dragging ? "cyan" : "neutral"} size="lg">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </IconBox>

        <p className="mt-3 text-sm font-medium text-text-primary">
          Drag &amp; drop a file here, or{" "}
          <span className="text-cyan-300 underline decoration-border-cyan underline-offset-2">
            browse
          </span>
        </p>
        <p className="mt-1 font-mono text-[11px] text-text-muted">
          Accepted: {acceptLabel} · Max {maxSizeMb} MB (local preview only)
        </p>
      </div>

      {localError && (
        <p role="alert" className="text-xs text-danger-400">
          {localError}
        </p>
      )}
    </div>
  );
}
