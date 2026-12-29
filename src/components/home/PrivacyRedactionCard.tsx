"use client";

import * as React from "react";
import { EyeOff, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { REDACTION_RULES, type RedactionRuleId } from "@/data/features";
import { Badge, Card, Toggle } from "@/components/ui";

export function PrivacyRedactionCard() {
  const [rules, setRules] = React.useState<Record<RedactionRuleId, boolean>>({
    pii: true,
    secrets: true,
    financial: true,
  });

  const enabledCount = Object.values(rules).filter(Boolean).length;

  const toggleRule = (id: RedactionRuleId, next: boolean) => {
    setRules((prev) => ({ ...prev, [id]: next }));
  };

  return (
    <Card
      variant="glass"
      padding="none"
      className="overflow-hidden border-border-default shadow-xl"
    >
      {/* Top gradient rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-brand opacity-75"
      />

      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-purple bg-purple-soft text-purple-300">
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Policy &amp; Redaction Preview
            </h3>
            <p className="font-mono text-[11px] text-text-muted">
              Toggle rules to inspect live sanitization
            </p>
          </div>
        </div>
        <Badge
          variant={enabledCount === 3 ? "success" : enabledCount > 0 ? "warning" : "danger"}
          size="sm"
          dot
        >
          {enabledCount}/3 Active
        </Badge>
      </div>

      {/* Rule Toggles */}
      <div className="divide-y divide-border-subtle px-5 sm:px-6">
        {REDACTION_RULES.map((rule) => (
          <div key={rule.id} className="py-3.5">
            <Toggle
              checked={rules[rule.id]}
              onChange={(checked) => toggleRule(rule.id, checked)}
              label={rule.label}
              description={rule.description}
              tone={rule.tone}
            />
          </div>
        ))}
      </div>

      {/* Live Sanitized Output Preview */}
      <div className="border-t border-border-subtle bg-bg-void/90 p-5 sm:p-6">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            Outbound Prompt Payload
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-success-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {enabledCount === 3 ? "Protected" : "Exposure Risk"}
          </span>
        </div>

        <p className="min-w-0 break-words rounded-xl border border-border-subtle bg-bg-elevated p-4 font-mono text-xs leading-9 text-text-secondary">
          Hi team, please share the Q4 summary with{" "}
          <span
            className={cn(
              "mx-1.5 my-0.5 inline-flex max-w-full items-center align-baseline break-all rounded-md px-2.5 py-0.5 font-semibold transition-colors [box-decoration-break:clone]",
              rules.pii ? "redact-pill-masked" : "redact-pill-exposed"
            )}
          >
            {rules.pii ? "[EMAIL_REDACTED]" : "alex.morgan@acme.example"}
          </span>{" "}
          and authenticate using key{" "}
          <span
            className={cn(
              "mx-1.5 my-0.5 inline-flex max-w-full items-center align-baseline break-all rounded-md px-2.5 py-0.5 font-semibold transition-colors [box-decoration-break:clone]",
              rules.secrets ? "redact-pill-masked" : "redact-pill-exposed"
            )}
          >
            {rules.secrets ? "[API_KEY_BLOCKED]" : "cg_live_demo_8f92xK"}
          </span>{" "}
          for billing card{" "}
          <span
            className={cn(
              "mx-1.5 my-0.5 inline-flex max-w-full items-center align-baseline break-all rounded-md px-2.5 py-0.5 font-semibold transition-colors [box-decoration-break:clone]",
              rules.financial ? "redact-pill-masked" : "redact-pill-exposed"
            )}
          >
            {rules.financial ? "[CARD_MASKED]" : "4111-XXXX-XXXX-4242"}
          </span>
          .
        </p>
      </div>
    </Card>
  );
}
