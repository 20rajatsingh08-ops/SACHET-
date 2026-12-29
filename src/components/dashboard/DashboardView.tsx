"use client";

import * as React from "react";
import {
  EyeOff,
  Plus,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  ApiError,
  apiRequest,
  validateDashboardResponse,
  type DashboardApiResponse,
} from "@/lib/api";
import type { DashboardKpi } from "@/data/dashboard";
import { useAuth } from "@/context/AuthContext";
import { Badge, ButtonLink, SkeletonBlock } from "@/components/ui";
import { ErrorBanner } from "@/components/system";
import { AlertsFeedCard } from "./AlertsFeedCard";
import { IntegrationsStrip } from "./IntegrationsStrip";
import { KpiTile } from "./KpiTile";
import { RecentScansCard } from "./RecentScansCard";

const KPI_ICONS: Record<string, React.ReactNode> = {
  "security-score": <ShieldCheck className="h-5 w-5" aria-hidden="true" />,
  "scans-week": <ScanSearch className="h-5 w-5" aria-hidden="true" />,
  "threats-detected": <ShieldAlert className="h-5 w-5" aria-hidden="true" />,
  "privacy-redactions": <EyeOff className="h-5 w-5" aria-hidden="true" />,
};

export function DashboardView() {
  const { user } = useAuth();
  const [kpis, setKpis] = React.useState<DashboardKpi[]>([]);
  const [alerts, setAlerts] = React.useState<DashboardApiResponse["alerts"]>([]);
  const [integrations, setIntegrations] = React.useState<
    DashboardApiResponse["integrations"]
  >([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<ApiError | null>(null);

  const loadDashboard = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiRequest<DashboardApiResponse>("/dashboard", {
        validator: validateDashboardResponse,
      });
      setKpis(response.data.kpis as DashboardKpi[]);
      setAlerts(response.data.alerts);
      setIntegrations(response.data.integrations);
    } catch (err) {
      setKpis([]);
      setAlerts([]);
      setIntegrations([]);
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Unable to load dashboard telemetry.",
              retryable: true,
            })
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const firstName = user?.name?.split(" ")[0] ?? "Analyst";

  const handleDismiss = (id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Welcome Greeting + Quick New Scan CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="cyan" size="sm" dot pulse>
            Live Security Overview
          </Badge>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Monitor posture telemetry, triage open alerts, and launch multi-agent scans.
          </p>
        </div>

        <ButtonLink
          href="/scan"
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          className="w-fit"
        >
          New Scan
        </ButtonLink>
      </div>

      {error && <ErrorBanner error={error} onRetry={loadDashboard} />}

      {loading ? (
        <div className="flex flex-col gap-6" role="status" aria-label="Loading dashboard">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SkeletonBlock variant="card" className="h-36" />
            <SkeletonBlock variant="card" className="h-36" />
            <SkeletonBlock variant="card" className="h-36" />
            <SkeletonBlock variant="card" className="h-36" />
          </div>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <SkeletonBlock variant="card" className="h-80" />
            <SkeletonBlock variant="card" className="h-80" />
          </div>
        </div>
      ) : (
        <>
          {/* Row 2: 4-Column Responsive KPI Grid */}
          {kpis.length > 0 ? (
            <section
              aria-label="Key security metrics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              {kpis.map((metric) => (
                <KpiTile
                  key={metric.id}
                  metric={metric}
                  icon={KPI_ICONS[metric.id]}
                />
              ))}
            </section>
          ) : !error ? (
            <div className="rounded-xl border border-border-subtle bg-bg-surface p-4 text-sm text-text-secondary">
              No scans yet — run your first check to populate security telemetry.
            </div>
          ) : null}

          {/* Row 3: 2-Column Split (Alerts Feed + Recent Scans) */}
          <section
            aria-label="Alerts and recent scans"
            className="grid grid-cols-1 gap-5 xl:grid-cols-2"
          >
            <AlertsFeedCard
              alerts={alerts}
              onDismiss={handleDismiss}
              onClearAll={() => setAlerts([])}
              onRestore={loadDashboard}
            />
            <RecentScansCard scans={[]} />
          </section>

          {/* Row 4: Connected Integrations Strip */}
          <section aria-label="Connected integrations">
            <IntegrationsStrip integrations={integrations} />
          </section>
        </>
      )}
    </div>
  );
}
