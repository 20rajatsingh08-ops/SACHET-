"use client";

import { Chrome, ShieldCheck } from "lucide-react";
import type { ExtensionConfigResponse } from "@/lib/api/contracts";
import { Badge, Button, Card, IconBox, Toggle } from "@/components/ui";

export interface ExtensionSettingsCardProps {
  config: ExtensionConfigResponse;
  onToggleSetting: (
    key: keyof ExtensionConfigResponse["settings"],
    next: boolean
  ) => void;
  onToggleInstalled: () => void;
}

export function ExtensionSettingsCard({
  config,
  onToggleSetting,
  onToggleInstalled,
}: ExtensionSettingsCardProps) {
  return (
    <Card variant="glass" padding="none" className="overflow-hidden border-border-purple/50">
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-brand opacity-80"
      />

      <div className="flex flex-col gap-4 border-b border-border-subtle p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <IconBox tone="purple" size="lg" glow>
            <Chrome className="h-5 w-5" aria-hidden="true" />
          </IconBox>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-text-primary">
                Chrome Extension
              </h2>
              <Badge variant="purple" size="sm">
                Manifest {config.manifestVersion} · v{config.version}
              </Badge>
              <Badge
                variant={config.installed ? "success" : "default"}
                size="sm"
                dot
              >
                {config.installed ? "Connected" : "Disconnected"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-text-secondary">
              Heartbeat: {config.lastHeartbeat} · {config.blockedToday} lookalike
              navigation attempts blocked today.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant={config.installed ? "secondary" : "purple"}
          size="sm"
          onClick={onToggleInstalled}
        >
          {config.installed ? "Disconnect" : "Connect Extension"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12">
        {/* Consent & Guardrail Toggles */}
        <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-bg-elevated px-4 lg:col-span-7">
          <div className="py-3.5">
            <Toggle
              checked={config.settings.blockLookalikes}
              disabled={!config.installed}
              onChange={(next) => onToggleSetting("blockLookalikes", next)}
              label="Block Lookalike & Homograph Domains"
              description="Warn before credential forms load on newly registered mimic sites."
              tone="purple"
            />
          </div>
          <div className="py-3.5">
            <Toggle
              checked={config.settings.warnDownloads}
              disabled={!config.installed}
              onChange={(next) => onToggleSetting("warnDownloads", next)}
              label="Warn on Risky Downloads"
              description="Intercept double-extension archives and unverified installers."
              tone="cyan"
            />
          </div>
          <div className="py-3.5">
            <Toggle
              checked={config.settings.localPreScreening}
              disabled={!config.installed}
              onChange={(next) => onToggleSetting("localPreScreening", next)}
              label="Local-First Pre-Screening"
              description="Run initial heuristics on-device before escalating unknown URLs."
              tone="cyan"
            />
          </div>
        </div>

        {/* Permission Scopes */}
        <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-elevated p-4 lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-primary">
            <ShieldCheck className="h-4 w-4 text-success-400" aria-hidden="true" />
            Declared Permission Scopes
          </div>
          <div className="flex flex-wrap gap-2">
            {config.permissions.map((perm) => (
              <span
                key={perm}
                className="rounded-lg border border-border-default bg-surface-1 px-2.5 py-1 font-mono text-[11px] text-cyan-300"
              >
                {perm}
              </span>
            ))}
          </div>
          <p className="mt-auto text-[11px] leading-relaxed text-text-muted">
            Compatible with <code className="font-mono text-text-secondary">GET /api/v1/extension/settings</code>.
            Zero broad browsing-history collection enabled.
          </p>
        </div>
      </div>
    </Card>
  );
}
