import * as React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconBox } from "@/components/ui/IconBox";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "empty-state-card flex flex-col items-center justify-center rounded-xl px-6 py-10 text-center",
        className
      )}
    >
      <IconBox tone="neutral" size="lg">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </IconBox>
      <h4 className="mt-4 text-sm font-semibold text-text-primary">{title}</h4>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-text-secondary">
        {description}
      </p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
