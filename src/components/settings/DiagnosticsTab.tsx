"use client";

import * as React from "react";
import { CheckCircle2, Play, XCircle } from "lucide-react";
import {
  getApiBaseUrl,
  isMockApiEnabled,
  validateDashboardResponse,
  validateExtensionConfigResponse,
  validateReportDetailResponse,
} from "@/lib/api";
import { MOCK_REPORTS } from "@/data/reports";
import { MOCK_EXTENSION_SETTINGS } from "@/data/integrations";
import { DASHBOARD_KPIS, INITIAL_SECURITY_ALERTS, DASHBOARD_INTEGRATIONS } from "@/data/dashboard";
import { Badge, Button, Card } from "@/components/ui";
import { ApiStatusPill } from "@/components/system";

interface SchemaCheckResult {
  endpoint: string;
  ok: boolean;
  detail: string;
}

export function DiagnosticsTab() {
  const mockMode = isMockApiEnabled();
  const baseUrl = getApiBaseUrl();
  const [checks, setChecks] = React.useState<SchemaCheckResult[] | null>(null);

  const runValidationChecks = () => {
    const dash = validateDashboardResponse({
      securityScore: 94,
      kpis: DASHBOARD_KPIS,
      alerts: INITIAL_SECURITY_ALERTS,
      integrations: DASHBOARD_INTEGRATIONS,
      generatedAt: new Date().toISOString(),
    });
    const report = validateReportDetailResponse(MOCK_REPORTS[0]);
    const ext = validateExtensionConfigResponse(MOCK_EXTENSION_SETTINGS);

    setChecks([
      {
        endpoint: "GET /api/v1/dashboard",
        ok: dash.ok,
        detail: dash.ok ? "Schema valid" : dash.error ?? "Failed",
      },
      {
        endpoint: "GET /api/v1/reports/{id}",
        ok: report.ok,
        detail: report.ok ? "Schema valid" : report.error ?? "Failed",
      },
      {
        endpoint: "GET /api/v1/extension/settings",
        ok: ext.ok,
        detail: ext.ok ? "Manifest V3 schema valid" : ext.error ?? "Failed",
      },
    ]);
  };

  return (
    <Card variant="default" padding="md" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            API &amp; Environment Diagnostics
          </h2>
          <p className="text-xs text-text-muted">
            Inspect active backend mode, base URL, and runtime schema validators.
          </p>
        </div>
        <ApiStatusPill status={mockMode ? "mock" : "online"} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-bg-elevated p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Transport Mode
          </p>
          <p className="mt-1.5 text-sm font-semibold text-text-primary">
            {mockMode
              ? "Mock Fallback Enabled (NEXT_PUBLIC_USE_MOCK_API)"
              : "Live FastAPI Mode"}
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-elevated p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Configured Base URL
          </p>
          <p className="mt-1.5 truncate font-mono text-sm font-semibold text-cyan-300">
            {baseUrl}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-elevated p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-text-primary">
              Runtime Schema Validation Suite
            </p>
            <p className="text-xs text-text-muted">
              Runs zero-dependency validators against mock API payloads.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Play className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={runValidationChecks}
          >
            Run Self-Check
          </Button>
        </div>

        {checks && (
          <ul className="mt-2 flex flex-col gap-2">
            {checks.map((c) => (
              <li
                key={c.endpoint}
                className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface-1 px-3 py-2 text-xs"
              >
                <span className="font-mono text-text-primary">{c.endpoint}</span>
                <Badge
                  variant={c.ok ? "success" : "danger"}
                  size="sm"
                  icon={
                    c.ok ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <XCircle className="h-3 w-3" />
                    )
                  }
                >
                  {c.detail}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
