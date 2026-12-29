"use client";

import * as React from "react";
import { RotateCcw, ShieldCheck } from "lucide-react";
import type { AlertSeverity, SecurityAlert } from "@/types/app";
import { Badge, Button, Card, Chip } from "@/components/ui";
import { AlertFeedItem } from "./AlertFeedItem";
import { EmptyState } from "./EmptyState";

const FILTER_OPTIONS: { key: "all" | AlertSeverity; label: string }[] = [
  { key: "all", label: "All" },
  { key: "critical", label: "Critical" },
  { key: "high", label: "High" },
  { key: "medium", label: "Medium" },
  { key: "info", label: "Info" },
];

export interface AlertsFeedCardProps {
  alerts: SecurityAlert[];
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onRestore: () => void;
}

export function AlertsFeedCard({
  alerts,
  onDismiss,
  onClearAll,
  onRestore,
}: AlertsFeedCardProps) {
  const [filter, setFilter] = React.useState<"all" | AlertSeverity>("all");

  const visibleAlerts = React.useMemo(() => {
    if (filter === "all") return alerts;
    return alerts.filter((item) => item.severity === filter);
  }, [alerts, filter]);

  return (
    <Card variant="default" padding="none" className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold text-text-primary">
            Security Alerts Feed
          </h2>
          <Badge variant={alerts.length > 0 ? "danger" : "success"} size="sm" dot>
            {alerts.length} Open
          </Badge>
        </div>

        {alerts.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={onClearAll}>
            Clear all
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={onRestore}
          >
            Restore alerts
          </Button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle bg-bg-elevated/40 px-5 py-2.5">
        {FILTER_OPTIONS.map((option) => (
          <Chip
            key={option.key}
            active={filter === option.key}
            size="sm"
            onClick={() => setFilter(option.key)}
            className="h-7 px-2.5 text-[11px]"
          >
            {option.label}
          </Chip>
        ))}
      </div>

      {/* Scrollable Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:max-h-[420px]">
        {visibleAlerts.length === 0 ? (
          <EmptyState
            icon={<ShieldCheck className="h-5 w-5 text-success-400" aria-hidden="true" />}
            title={alerts.length === 0 ? "All clear — inbox zero" : "No matching alerts"}
            description={
              alerts.length === 0
                ? "All security alerts have been dismissed. Restore sample alerts to preview the feed again."
                : `No active alerts match the "${filter}" severity filter right now.`
            }
            action={
              alerts.length === 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={onRestore}
                >
                  Restore Demo Alerts
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  Show All Alerts
                </Button>
              )
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {visibleAlerts.map((alert) => (
              <AlertFeedItem
                key={alert.id}
                alert={alert}
                onDismiss={onDismiss}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
