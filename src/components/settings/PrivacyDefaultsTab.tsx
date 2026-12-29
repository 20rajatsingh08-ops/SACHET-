"use client";

import * as React from "react";
import { Card, Toggle } from "@/components/ui";

export function PrivacyDefaultsTab() {
  const [autoRedact, setAutoRedact] = React.useState(true);
  const [localFirst, setLocalFirst] = React.useState(true);
  const [zeroRetention, setZeroRetention] = React.useState(true);
  const [weeklyDigest, setWeeklyDigest] = React.useState(false);

  return (
    <Card variant="default" padding="md">
      <div className="border-b border-border-subtle pb-4">
        <h2 className="text-base font-semibold text-text-primary">
          Privacy &amp; Redaction Defaults
        </h2>
        <p className="text-xs text-text-muted">
          Configure how sensitive text and media are handled before leaving your browser.
        </p>
      </div>

      <div className="divide-y divide-border-subtle">
        <div className="py-4">
          <Toggle
            checked={autoRedact}
            onChange={setAutoRedact}
            label="Auto-Redact Before External AI"
            description="Automatically mask emails, phone numbers, API keys, and credentials prior to outbound model calls."
            tone="purple"
          />
        </div>
        <div className="py-4">
          <Toggle
            checked={localFirst}
            onChange={setLocalFirst}
            label="Local-First Screening Preference"
            description="Execute heuristic checks inside the browser whenever possible before escalating."
            tone="cyan"
          />
        </div>
        <div className="py-4">
          <Toggle
            checked={zeroRetention}
            onChange={setZeroRetention}
            label="Strict Zero-Retention Default"
            description="Discard scanned payloads immediately after verdict synthesis."
            tone="cyan"
          />
        </div>
        <div className="py-4">
          <Toggle
            checked={weeklyDigest}
            onChange={setWeeklyDigest}
            label="Weekly Security Digest"
            description="Opt-in summary of blocked threats and trust score changes."
            tone="cyan"
          />
        </div>
      </div>
    </Card>
  );
}
