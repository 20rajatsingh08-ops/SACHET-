"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Plus, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ApiError,
  apiRequest,
  validateIncidentsResponse,
  type IncidentRecord,
  type IncidentStatus,
  type IncidentsListResponse,
} from "@/lib/api";
import {
  INCIDENT_GUARDRAIL_NOTICE,
  INITIAL_INCIDENTS,
} from "@/data/incidents";
import { Badge, Button, Card, Chip, InlineAlert, SkeletonBlock } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ApiStatusPill, ErrorBanner } from "@/components/system";
import { IncidentDetailDrawer } from "./IncidentDetailDrawer";
import { IncidentIntakeForm } from "./IncidentIntakeForm";

const STATUS_FILTERS: { id: "all" | IncidentStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "triaging", label: "Triaging" },
  { id: "contained", label: "Contained" },
  { id: "resolved", label: "Resolved" },
];

const SEVERITY_STYLE = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  info: "severity-info",
};

export function IncidentsView() {
  const [incidents, setIncidents] = React.useState<IncidentRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<ApiError | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<"all" | IncidentStatus>("all");
  const [showForm, setShowForm] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const loadIncidents = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiRequest<IncidentsListResponse>("/incidents", {
        validator: validateIncidentsResponse,
        mockLatencyMs: 180,
        mockResolver: () => ({
          items: INITIAL_INCIDENTS,
          total: INITIAL_INCIDENTS.length,
        }),
      });
      setIncidents(response.data.items);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Unable to load security incidents.",
              retryable: true,
            })
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const selectedIncident =
    incidents.find((item) => item.id === selectedId) ?? null;

  const visibleIncidents = React.useMemo(() => {
    if (statusFilter === "all") return incidents;
    return incidents.filter((item) => item.status === statusFilter);
  }, [incidents, statusFilter]);

  const handleCreated = (created: IncidentRecord) => {
    setIncidents((prev) => [created, ...prev]);
    setShowForm(false);
    setSelectedId(created.id);
  };

  const handleStatusChange = (id: string, nextStatus: IncidentStatus) => {
    setIncidents((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
  };

  const handleTogglePlaybookStep = (incidentId: string, stepId: string) => {
    setIncidents((prev) =>
      prev.map((item) => {
        if (item.id !== incidentId) return item;
        return {
          ...item,
          playbook: item.playbook.map((step) =>
            step.id === stepId
              ? { ...step, status: step.status === "done" ? "todo" : "done" }
              : step
          ),
        };
      })
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="danger" size="sm" dot>
              Incident Response · Guided Playbooks
            </Badge>
            <ApiStatusPill status="mock" />
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Incidents &amp; Recovery
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-secondary">
            Track open alerts, launch structured recovery playbooks, and inspect
            linked scan reports without automatic account changes.
          </p>
        </div>

        <Button
          type="button"
          variant={showForm ? "secondary" : "primary"}
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setShowForm((prev) => !prev)}
          className="w-fit"
        >
          {showForm ? "Close Form" : "New Incident"}
        </Button>
      </div>

      {/* Explicit Automation Guardrail Banner */}
      <InlineAlert severity="info" title="Safety Guardrail">
        {INCIDENT_GUARDRAIL_NOTICE}
      </InlineAlert>

      {error && <ErrorBanner error={error} onRetry={loadIncidents} />}

      {showForm && (
        <IncidentIntakeForm
          onCreated={handleCreated}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Status Filter Strip */}
      <div
        role="group"
        aria-label="Filter incidents by status"
        className="flex flex-wrap gap-2"
      >
        {STATUS_FILTERS.map((opt) => (
          <Chip
            key={opt.id}
            active={statusFilter === opt.id}
            size="sm"
            onClick={() => setStatusFilter(opt.id)}
          >
            {opt.label}
          </Chip>
        ))}
      </div>

      {/* Incident List */}
      {loading ? (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading incidents">
          <SkeletonBlock variant="card" className="h-32" />
          <SkeletonBlock variant="card" className="h-32" />
          <SkeletonBlock variant="card" className="h-32" />
        </div>
      ) : visibleIncidents.length === 0 ? (
        <Card variant="default" padding="md">
          <EmptyState
            icon={<ShieldCheck className="h-5 w-5 text-success-400" aria-hidden="true" />}
            title="No incidents match this status filter"
            description="Switch filters or log a new incident to launch a guided recovery playbook."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStatusFilter("all")}
              >
                Show All Incidents
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {visibleIncidents.map((incident) => {
            const doneSteps = incident.playbook.filter(
              (s) => s.status === "done"
            ).length;
            return (
              <Card
                key={incident.id}
                variant="default"
                padding="md"
                className="flex flex-col gap-3 transition-colors hover:border-border-cyan"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                        SEVERITY_STYLE[incident.severity]
                      )}
                    >
                      {incident.severity}
                    </span>
                    <Badge variant="default" size="sm" className="capitalize">
                      {incident.status}
                    </Badge>
                    <span className="font-mono text-[11px] text-text-muted">
                      {incident.id} · {incident.detectedAt}
                    </span>
                  </div>

                  <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
                    Playbook: {doneSteps}/{incident.playbook.length} done
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-text-primary">
                    {incident.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {incident.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] text-text-muted">
                      Asset: <strong className="text-text-secondary">{incident.affectedAsset}</strong>
                    </span>
                    <Link
                      href={`/reports/${incident.reportId}`}
                      className="font-mono text-[11px] text-cyan-300 hover:text-cyan-400 focus-ring rounded-sm"
                    >
                      Report: {incident.reportId}
                    </Link>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => setSelectedId(incident.id)}
                  >
                    Inspect &amp; Playbook
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <IncidentDetailDrawer
        incident={selectedIncident}
        onClose={() => setSelectedId(null)}
        onStatusChange={handleStatusChange}
        onTogglePlaybookStep={handleTogglePlaybookStep}
      />
    </div>
  );
}
