"use client";

import * as React from "react";
import { ArrowRight, ScanSearch } from "lucide-react";
import type { RecentScanRecord, ScanInputType } from "@/data/dashboard";
import { Button, ButtonLink, Card, Chip } from "@/components/ui";
import { EmptyState } from "./EmptyState";
import { ScanRow } from "./ScanRow";

const TYPE_FILTERS: { key: "all" | ScanInputType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "URL", label: "URL" },
  { key: "Email", label: "Email" },
  { key: "Message", label: "Message" },
  { key: "AI Prompt", label: "AI Prompt" },
];

export interface RecentScansCardProps {
  scans: RecentScanRecord[];
}

export function RecentScansCard({ scans }: RecentScansCardProps) {
  const [selectedType, setSelectedType] = React.useState<"all" | ScanInputType>("all");

  const visibleScans = React.useMemo(() => {
    if (selectedType === "all") return scans;
    return scans.filter((scan) => scan.inputType === selectedType);
  }, [scans, selectedType]);

  return (
    <Card variant="default" padding="none" className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Recent Scans
          </h2>
          <p className="text-[11px] text-text-muted">
            Risk level &amp; confidence reported separately
          </p>
        </div>

        <ButtonLink
          href="/scan"
          variant="ghost"
          size="sm"
          rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          New Scan
        </ButtonLink>
      </div>

      {/* Type Filter Chips */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle bg-bg-elevated/40 px-5 py-2.5">
        {TYPE_FILTERS.map((option) => (
          <Chip
            key={option.key}
            active={selectedType === option.key}
            size="sm"
            onClick={() => setSelectedType(option.key)}
            className="h-7 px-2.5 text-[11px]"
          >
            {option.label}
          </Chip>
        ))}
      </div>

      {/* Scan Rows */}
      <div className="flex-1 overflow-y-auto p-4 sm:max-h-[420px]">
        {visibleScans.length === 0 ? (
          <EmptyState
            icon={<ScanSearch className="h-5 w-5" aria-hidden="true" />}
            title="No scans match this filter"
            description="Run a new Check Anything scan or switch filters to see recent activity."
            action={
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedType("all")}
                >
                  Reset Filter
                </Button>
                <ButtonLink href="/scan" variant="primary" size="sm">
                  Start Scan
                </ButtonLink>
              </>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {visibleScans.map((scan) => (
              <ScanRow key={scan.id} scan={scan} />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
