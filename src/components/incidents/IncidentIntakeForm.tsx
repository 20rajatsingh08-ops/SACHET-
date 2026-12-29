"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { maskSecretsInText } from "@/lib/redaction-guard";
import { apiRequest } from "@/lib/api";
import type { IncidentRecord } from "@/lib/api/contracts";
import type { AlertSeverity } from "@/types/app";
import {
  INCIDENT_TYPE_OPTIONS,
  PLAYBOOK_TEMPLATES,
  type IncidentTypeKey,
} from "@/data/incidents";
import { Button, Card, Chip, Input, Textarea } from "@/components/ui";

const SEVERITIES: AlertSeverity[] = ["critical", "high", "medium", "low"];

export interface IncidentIntakeFormProps {
  onCreated: (incident: IncidentRecord) => void;
  onCancel?: () => void;
}

export function IncidentIntakeForm({
  onCreated,
  onCancel,
}: IncidentIntakeFormProps) {
  const [type, setType] = React.useState<IncidentTypeKey>("suspicious_link");
  const [severity, setSeverity] = React.useState<AlertSeverity>("high");
  const [title, setTitle] = React.useState("");
  const [affectedAsset, setAffectedAsset] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const handleSelectType = (next: IncidentTypeKey) => {
    setType(next);
    const meta = INCIDENT_TYPE_OPTIONS.find((o) => o.id === next);
    if (meta) setSeverity(meta.defaultSeverity);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() && !affectedAsset.trim()) return;

    setSubmitting(true);
    const typeMeta =
      INCIDENT_TYPE_OPTIONS.find((o) => o.id === type) ?? INCIDENT_TYPE_OPTIONS[0];
    const safeAsset = maskSecretsInText(affectedAsset.trim() || typeMeta.label).sanitized;
    const safeNotes = maskSecretsInText(
      notes.trim() || typeMeta.description
    ).sanitized;

    try {
      const response = await apiRequest<IncidentRecord>("/incidents", {
        method: "POST",
        body: { type, severity, title: title.trim(), affectedAsset: safeAsset },
        mockLatencyMs: 280,
        mockResolver: () => ({
          id: `inc-${Math.floor(500 + Math.random() * 400)}`,
          title: title.trim() || `${typeMeta.label} Report`,
          summary: safeNotes,
          severity,
          status: "open",
          source:
            type === "exposed_password" || type === "sensitive_document"
              ? "privacy"
              : type === "suspicious_link"
                ? "website"
                : "system",
          detectedAt: "Just now",
          confidencePercent: 80,
          affectedAsset: safeAsset,
          reportId: "rpt-phish-001",
          playbook: PLAYBOOK_TEMPLATES[type].map((step) => ({
            ...step,
            status: "todo",
          })),
        }),
      });
      onCreated(response.data);
      setTitle("");
      setAffectedAsset("");
      setNotes("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="glass" padding="md" className="border-border-cyan/50">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Log New Security Incident
          </h2>
          <p className="text-xs text-text-muted">
            Creates a guided recovery playbook (POST /api/v1/incidents mock).
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close incident intake form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        {/* Incident Type Selector */}
        <div>
          <span className="mb-2 block text-xs font-medium text-text-secondary">
            Incident Type
          </span>
          <div className="flex flex-wrap gap-2">
            {INCIDENT_TYPE_OPTIONS.map((option) => (
              <Chip
                key={option.id}
                active={type === option.id}
                size="sm"
                onClick={() => handleSelectType(option.id)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>

        {/* Severity Selector */}
        <div>
          <span className="mb-2 block text-xs font-medium text-text-secondary">
            Severity
          </span>
          <div className="flex flex-wrap gap-2">
            {SEVERITIES.map((sev) => (
              <Chip
                key={sev}
                active={severity === sev}
                size="sm"
                onClick={() => setSeverity(sev)}
                className="capitalize"
              >
                {sev}
              </Chip>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Incident Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Suspicious invoice link clicked"
          />
          <Input
            label="Affected Asset / Domain / Account"
            value={affectedAsset}
            onChange={(e) => setAffectedAsset(e.target.value)}
            placeholder="e.g. billing-portal.example (secrets masked)"
          />
        </div>

        <Textarea
          label="Notes (Optional — secrets masked automatically)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Describe what happened without pasting raw passwords..."
        />

        <div className="flex flex-wrap justify-end gap-2">
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={submitting}
            disabled={!title.trim() && !affectedAsset.trim()}
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Create Incident
          </Button>
        </div>
      </form>
    </Card>
  );
}
