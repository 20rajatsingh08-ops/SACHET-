import * as React from "react";
import { cn } from "@/lib/utils";

export type SkeletonVariant = "line" | "rect" | "circle" | "card";

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  line: "h-3.5 w-full rounded-md",
  rect: "h-10 w-full rounded-lg",
  circle: "h-10 w-10 rounded-full",
  card: "h-36 w-full rounded-xl border border-border-subtle",
};

export interface SkeletonBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
}

export function SkeletonBlock({
  variant = "line",
  className,
  ...props
}: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "skeleton-shimmer",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
