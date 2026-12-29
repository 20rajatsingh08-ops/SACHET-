"use client";

import { ASYNC_TRANSPORT_META } from "@/data/scanners";
import type { AsyncTransport } from "@/types/scanners";
import { Chip } from "@/components/ui";

const TRANSPORTS: AsyncTransport[] = ["polling", "sse", "websocket"];

export interface TransportModeSelectorProps {
  selected: AsyncTransport;
  onSelect: (mode: AsyncTransport) => void;
  disabled?: boolean;
}

export function TransportModeSelector({
  selected,
  onSelect,
  disabled = false,
}: TransportModeSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
          Async Transport Mode (Mock)
        </span>
        <span className="text-[11px] text-text-secondary">
          {ASYNC_TRANSPORT_META[selected].description}
        </span>
      </div>

      <div
        role="group"
        aria-label="Select async progress transport mode"
        className="flex flex-wrap gap-2"
      >
        {TRANSPORTS.map((mode) => (
          <Chip
            key={mode}
            active={selected === mode}
            disabled={disabled}
            size="sm"
            onClick={() => onSelect(mode)}
          >
            {ASYNC_TRANSPORT_META[mode].label}
          </Chip>
        ))}
      </div>
    </div>
  );
}
