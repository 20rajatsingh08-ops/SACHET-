"use client";

import { getEnvConfig, validateLiveEnv } from "@/lib/env";
import { Badge } from "@/components/ui/Badge";

export interface ConnectionStatusChipProps {
  className?: string;
}

export function ConnectionStatusChip({ className }: ConnectionStatusChipProps) {
  const env = getEnvConfig();
  const validation = validateLiveEnv(env);

  if (!env.useMockApi && !validation.valid) {
    return (
      <Badge variant="danger" size="sm" dot className={className}>
        Env Missing
      </Badge>
    );
  }

  if (env.useMockApi) {
    return (
      <Badge variant="purple" size="sm" dot className={className}>
        Mock Mode
      </Badge>
    );
  }

  return (
    <Badge variant="success" size="sm" dot pulse className={className}>
      Live API
    </Badge>
  );
}
