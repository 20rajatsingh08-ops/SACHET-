"use client";

import * as React from "react";
import {
  CheckCircle2,
  ExternalLink,
  Flag,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { BROWSER_POPUP_SAMPLE } from "@/data/features";
import { AlertBanner, Badge, Button, IconBox } from "@/components/ui";

type PopupActionState = "blocked" | "left" | "reported";

export function BrowserWarningCard() {
  const [actionState, setActionState] = React.useState<PopupActionState>("blocked");

  return (
    <div className="browser-frame overflow-hidden rounded-2xl">
      {/* Window Chrome Bar */}
      <div className="browser-chrome flex items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--browser-dot-close)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--browser-dot-min)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--browser-dot-max)]" />
        </div>

        <div className="browser-url-bar flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-1.5">
          <ShieldAlert
            className="h-3.5 w-3.5 shrink-0 text-danger-400"
            aria-hidden="true"
          />
          <span className="truncate font-mono text-[11px] text-danger-300">
            {BROWSER_POPUP_SAMPLE.fakeUrl}
          </span>
        </div>

        <Badge variant="purple" size="sm" className="hidden shrink-0 sm:inline-flex">
          MV3 Guard
        </Badge>
      </div>

      {/* Warning Popup Content */}
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <IconBox tone="danger" size="md" glow>
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </IconBox>
            <div>
              <p className="text-sm font-semibold text-text-primary">
                SACHET Browser Shield
              </p>
              <p className="font-mono text-[11px] text-text-muted">
                Real-time navigation interception
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Threat Index
            </span>
            <span className="font-mono text-xl font-bold text-danger-300 tabular-nums">
              {BROWSER_POPUP_SAMPLE.riskScore}%
            </span>
          </div>
        </div>

        {actionState === "blocked" ? (
          <AlertBanner
            variant="danger"
            title={BROWSER_POPUP_SAMPLE.alertTitle}
            description={BROWSER_POPUP_SAMPLE.alertDescription}
            actions={
              <>
                <Button
                  variant="danger"
                  size="sm"
                  leftIcon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setActionState("left")}
                >
                  Leave Safely
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Flag className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setActionState("reported")}
                >
                  Report Site
                </Button>
              </>
            }
          />
        ) : (
          <AlertBanner
            variant="success"
            icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
            title={
              actionState === "left"
                ? "Navigation safely aborted"
                : "Threat sample queued for review"
            }
            description={
              actionState === "left"
                ? "Returned to a safe blank tab. No credentials or cookies were transmitted."
                : "Anonymous URL metadata submitted to threat intel preview queue."
            }
            actions={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActionState("blocked")}
              >
                Replay Warning
              </Button>
            }
          />
        )}

        {/* Detected Signals List */}
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {BROWSER_POPUP_SAMPLE.signals.map((signal) => (
            <li
              key={signal}
              className="rounded-lg border border-border-subtle bg-surface-1 px-3 py-2 font-mono text-[11px] leading-snug text-text-secondary"
            >
              {signal}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-[11px] text-text-muted">
          <span className="font-mono">On-device heuristic match</span>
          <span className="inline-flex items-center gap-1 font-medium text-cyan-300">
            Manifest V3 Sandbox
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
}
