"use client";

import * as React from "react";
import { RotateCcw, Search, ShieldQuestion } from "lucide-react";
import {
  ApiError,
  apiRequest,
} from "@/lib/api";
import {
  THREAT_FEED_PROVIDERS,
  type IndicatorKind,
  type ThreatIndicatorRecord,
} from "@/data/threat-intel";
import {
  Badge,
  Button,
  Card,
  Chip,
  InlineAlert,
  Input,
  SkeletonBlock,
} from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ErrorBanner } from "@/components/system";
import { EvidenceDisclaimer } from "@/components/scanners/shared";
import { IndicatorRow } from "./IndicatorRow";
import { ProviderStatusStrip } from "./ProviderStatusStrip";

const KIND_FILTERS: { id: "all" | IndicatorKind; label: string }[] = [
  { id: "all", label: "All Types" },
  { id: "domain", label: "Domains" },
  { id: "url", label: "URLs" },
  { id: "hash", label: "Hashes" },
  { id: "ip", label: "IPs" },
];

export function ThreatIntelView() {
  const [query, setQuery] = React.useState("");
  const [kind, setKind] = React.useState<"all" | IndicatorKind>("all");
  const [records, setRecords] = React.useState<ThreatIndicatorRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<ApiError | null>(null);

  const loadIndicators = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiRequest<
        ThreatIndicatorRecord[] | { items?: ThreatIndicatorRecord[] }
      >("/threat-intel");
      const data = response.data;
      setRecords(
        Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : []
      );
    } catch (err) {
      setRecords([]);
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Unable to load threat intelligence feeds.",
              retryable: true,
            })
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadIndicators();
  }, [loadIndicators]);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((record) => {
      const kindMatch = kind === "all" || record.kind === kind;
      const queryMatch =
        !q ||
        record.indicator.toLowerCase().includes(q) ||
        record.classification.toLowerCase().includes(q) ||
        record.source.toLowerCase().includes(q);
      return kindMatch && queryMatch;
    });
  }, [records, query, kind]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="cyan" size="sm" dot pulse>
          Threat Intelligence · IOC Lookup
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Threat Intelligence
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Search domains, URLs, file hashes, and IP indicators with source
          reliability, freshness timestamps, and provider quota status.
        </p>
      </div>

      {/* Explicit No Match != Safe notice */}
      <InlineAlert severity="medium" title="Important: No match ≠ Safe">
        Absence of a match in threat feeds never proves a domain, URL, file, or
        IP is safe. Newly launched phishing infrastructure and zero-day payloads
        frequently have zero feed hits for hours or days.
      </InlineAlert>

      <ProviderStatusStrip providers={THREAT_FEED_PROVIDERS} />

      {error && <ErrorBanner error={error} onRetry={loadIndicators} />}

      <Card variant="glass" padding="md" className="flex flex-col gap-4 border-border-default">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Input
            aria-label="Search threat indicators"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search domain, URL, hash, IP, or classification..."
            leftIcon={<Search className="h-4 w-4" />}
            wrapperClassName="flex-1 lg:max-w-md"
          />

          <div role="group" aria-label="Filter indicator type" className="flex flex-wrap gap-1.5">
            {KIND_FILTERS.map((opt) => (
              <Chip
                key={opt.id}
                active={kind === opt.id}
                size="sm"
                onClick={() => setKind(opt.id)}
              >
                {opt.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-text-muted">
          <span className="font-mono tabular-nums">
            Showing {visible.length} of {records.length} indicators (live backend)
          </span>
          {(query || kind !== "all") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => {
                setQuery("");
                setKind("all");
              }}
            >
              Reset
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col gap-3" role="status" aria-label="Loading threat indicators">
            <SkeletonBlock variant="card" className="h-24" />
            <SkeletonBlock variant="card" className="h-24" />
            <SkeletonBlock variant="card" className="h-24" />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<ShieldQuestion className="h-5 w-5 text-warning-400" aria-hidden="true" />}
            title="No matching indicator found (no match ≠ safe)"
            description="Unlisted indicators may still be newly registered, private, or malicious. Run a full multi-agent check in /scan before trusting."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setKind("all");
                }}
              >
                Clear Search
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {visible.map((record) => (
              <IndicatorRow key={record.id} record={record} />
            ))}
          </div>
        )}
      </Card>

      <EvidenceDisclaimer
        title="Feed Freshness & Mock Data Notice"
        notes={[
          "Provider statuses, quotas, and timestamps shown above are simulated preview fixtures for UI verification.",
          "Stale or quota-limited feeds reduce coverage — always treat missing hits as unverified rather than safe.",
        ]}
      />
    </div>
  );
}
