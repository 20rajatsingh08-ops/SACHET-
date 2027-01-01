"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import type { IncidentRecord, IncidentStatus } from "@/lib/api/contracts";
import { INCIDENT_TYPE_OPTIONS } from "@/data/incidents";
import { Badge, Chip, SkeletonBlock } from "@/components/ui";
import { PlaybookStepper } from "./PlaybookStepper";

const STATUS_OPTIONS: IncidentStatus[] = [
  "open",
  "triaging",
  "contained",
  "resolved",
];

const SEVERITY_STYLE = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  info: "severity-info",
};

export interface IncidentDetailDrawerProps {
  incident: IncidentRecord | null;
  onClose: () => void;
  onStatusChange: (id: string, status: IncidentStatus) => void;
  onTogglePlaybookStep: (incidentId: string, stepId: string) => void;
}

export function IncidentDetailDrawer({
  incident,
  onClose,
  onStatusChange,
  onTogglePlaybookStep,
}: IncidentDetailDrawerProps) {
  const [loading, setLoading] = React.useState(false);

  // Refresh live GET /api/v1/incidents/{id} detail on open
  React.useEffect(() => {
    if (!incident) return;
    let active = true;
    setLoading(true);
    apiRequest<IncidentRecord>(`/incidents/${encodeURIComponent(incident.id)}`)
      .catch(() => {
        // Keep currently loaded incident summary if detail refresh fails
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [incident?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!incident) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [incident, onClose]);

  if (!incident) return null;

  const resource =
    incident.source === "privacy"
      ? INCIDENT_TYPE_OPTIONS.find((o) => o.id === "exposed_password")?.officialResource
      : INCIDENT_TYPE_OPTIONS.find((o) => o.id === "suspicious_link")?.officialResource;

  return (
    <div className="fixed inset-0 z-[var(--z-drawer)] flex justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="modal-backdrop fixed inset-0"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Incident details: ${incident.title}`}
        className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-default bg-bg-elevated shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                  SEVERITY_STYLE[incident.severity]
                )}
              >
                {incident.severity}
              </span>
              <span className="font-mono text-[11px] text-text-muted">
                {incident.id} · {incident.detectedAt}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-semibold text-text-primary">
              {incident.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close incident drawer"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-secondary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {loading ? (
            <div className="flex flex-col gap-4">
              <SkeletonBlock className="h-16 w-full" />
              <SkeletonBlock variant="card" className="h-28" />
              <SkeletonBlock variant="card" className="h-48" />
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <p className="text-sm leading-relaxed text-text-secondary">
                {incident.summary}
              </p>

              {/* Linked Asset & Report */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border-subtle bg-surface-1 p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    Affected Asset
                  </p>
                  <p className="mt-1 truncate font-mono text-xs font-medium text-text-primary">
                    {incident.affectedAsset}
                  </p>
                </div>

                <div className="rounded-xl border border-border-subtle bg-surface-1 p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    Linked Scan Report
                  </p>
                  <Link
                    href={`/reports/${incident.reportId}`}
                    className="mt-1 inline-flex items-center gap-1 font-mono text-xs font-semibold text-cyan-300 hover:text-cyan-400 focus-ring rounded-sm"
                  >
                    {incident.reportId}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Status Update Controls */}
              <div className="rounded-xl border border-border-subtle bg-surface-1 p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-text-primary">
                    Incident Status
                  </span>
                  <Badge variant="default" size="sm">
                    Conf: {incident.confidencePercent}%
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((status) => (
                    <Chip
                      key={status}
                      active={incident.status === status}
                      size="sm"
                      onClick={() => onStatusChange(incident.id, status)}
                      className="capitalize"
                    >
                      {status}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* Stepwise Playbook Checklist */}
              <PlaybookStepper
                steps={incident.playbook}
                resource={resource}
                onToggleStep={(stepId) =>
                  onTogglePlaybookStep(incident.id, stepId)
                }
              />
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
