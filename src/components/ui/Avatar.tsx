import { cn } from "@/lib/utils";

export type AvatarSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-xs",
  lg: "h-10 w-10 text-sm",
};

export interface AvatarProps {
  initials: string;
  size?: AvatarSize;
  online?: boolean;
  className?: string;
}

export function Avatar({
  initials,
  size = "sm",
  online = false,
  className,
}: AvatarProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full border font-mono font-semibold uppercase select-none",
        "border-[var(--avatar-border)] bg-[var(--avatar-bg)] text-[var(--avatar-text)]",
        SIZE_CLASSES[size],
        className
      )}
      aria-hidden="true"
    >
      <span>{initials.slice(0, 2)}</span>
      {online && (
        <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-bg-base bg-success-400" />
      )}
    </span>
  );
}
