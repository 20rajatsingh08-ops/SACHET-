import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";

export type ContainerSize = "sm" | "md" | "lg" | "xl" | "2xl";

const CONTAINER_SIZES: Record<ContainerSize, string> = {
  sm: "max-w-[var(--container-sm)]",
  md: "max-w-[var(--container-md)]",
  lg: "max-w-[var(--container-lg)]",
  xl: "max-w-[var(--container-xl)]",
  "2xl": "max-w-[var(--container-2xl)]",
};

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: ContainerSize;
}

export function Container({
  size = "xl",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        CONTAINER_SIZES[size],
        className
      )}
      {...props}
    />
  );
}

export type SectionSpacing = "none" | "sm" | "md" | "lg";
export type SectionSurface = "transparent" | "base" | "elevated" | "surface1";

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  none: "py-0",
  sm: "py-12 md:py-16",
  md: "py-16 md:py-24",
  lg: "py-24 md:py-32",
};

const SURFACE_CLASSES: Record<SectionSurface, string> = {
  transparent: "bg-transparent",
  base: "bg-transparent",
  elevated: "bg-transparent",
  surface1: "bg-transparent",
};

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: SectionSpacing;
  surface?: SectionSurface;
  containerSize?: ContainerSize;
  borderedTop?: boolean;
  borderedBottom?: boolean;
  showGrid?: boolean;
  showGlow?: boolean;
  contained?: boolean;
}

export function Section({
  spacing = "md",
  surface = "transparent",
  containerSize = "xl",
  borderedTop: _borderedTop = false,
  borderedBottom: _borderedBottom = false,
  showGrid: _showGrid = false,
  showGlow: _showGlow = false,
  contained = true,
  className,
  children,
  ...props
}: SectionProps) {
  void _borderedTop;
  void _borderedBottom;
  void _showGrid;
  void _showGlow;
  return (
    <section
      className={cn(
        "relative scroll-mt-[var(--nav-height)] overflow-x-clip",
        SPACING_CLASSES[spacing],
        SURFACE_CLASSES[surface],
        className
      )}
      {...props}
    >
      <div className="relative z-[var(--z-content)]">
        {contained ? (
          <Container size={containerSize}>{children}</Container>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export interface SectionHeaderProps {
  badge?: string;
  badgeVariant?: BadgeVariant;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({
  badge,
  badgeVariant = "cyan",
  title,
  description,
  align = "center",
  className,
}: SectionHeaderProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isCentered ? "mx-auto max-w-3xl items-center text-center" : "max-w-2xl items-start text-left",
        className
      )}
    >
      {badge && (
        <Badge variant={badgeVariant} dot>
          {badge}
        </Badge>
      )}
      <h2 className="text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="text-base leading-relaxed text-text-secondary sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
