"use client";

import { ShieldCheck } from "lucide-react";
import {
  PRIVACY_ENTITIES,
  type PrivacyEntityKey,
} from "@/data/privacy-workbench";
import { Button, Chip } from "@/components/ui";

export interface EntityTogglePillsProps {
  enabled: Record<PrivacyEntityKey, boolean>;
  counts: Record<PrivacyEntityKey, number>;
  onToggle: (key: PrivacyEntityKey) => void;
  onRedactAll: () => void;
}

export function EntityTogglePills({
  enabled,
  counts,
  onToggle,
  onRedactAll,
}: EntityTogglePillsProps) {
  const allOn = Object.values(enabled).every(Boolean);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        role="group"
        aria-label="Toggle redaction entity rules"
        className="flex flex-wrap items-center gap-2"
      >
        {PRIVACY_ENTITIES.map((entity) => (
          <Chip
            key={entity.id}
            active={enabled[entity.id]}
            size="sm"
            onClick={() => onToggle(entity.id)}
          >
            {entity.label}
            {counts[entity.id] > 0 && (
              <span className="ml-1 font-mono text-[10px] opacity-85">
                ({counts[entity.id]})
              </span>
            )}
          </Chip>
        ))}
      </div>

      <Button
        type="button"
        variant={allOn ? "secondary" : "primary"}
        size="sm"
        disabled={allOn}
        leftIcon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
        onClick={onRedactAll}
      >
        {allOn ? "All Redacted" : "Redact All"}
      </Button>
    </div>
  );
}
