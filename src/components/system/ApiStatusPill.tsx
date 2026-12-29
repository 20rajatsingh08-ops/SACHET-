import { Badge, type BadgeVariant } from "@/components/ui/Badge";

export type ApiConnectionStatus = "mock" | "online" | "degraded" | "offline";

const STATUS_META: Record<
  ApiConnectionStatus,
  { label: string; variant: BadgeVariant; pulse?: boolean }
> = {
  mock: { label: "Mock API", variant: "purple" },
  online: { label: "API Online", variant: "success", pulse: true },
  degraded: { label: "Degraded", variant: "warning", pulse: true },
  offline: { label: "Offline", variant: "danger" },
};

export interface ApiStatusPillProps {
  status?: ApiConnectionStatus;
  className?: string;
}

export function ApiStatusPill({
  status = "mock",
  className,
}: ApiStatusPillProps) {
  const meta = STATUS_META[status];
  return (
    <Badge
      variant={meta.variant}
      size="sm"
      dot
      pulse={meta.pulse}
      className={className}
    >
      {meta.label}
    </Badge>
  );
}
