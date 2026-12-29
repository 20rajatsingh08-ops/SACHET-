"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DropdownMenuProps {
  trigger: (props: {
    open: boolean;
    toggle: () => void;
    buttonProps: {
      "aria-expanded": boolean;
      "aria-haspopup": "menu";
      onClick: () => void;
    };
  }) => React.ReactNode;
  align?: "left" | "right";
  widthClass?: string;
  className?: string;
  children: (helpers: { close: () => void }) => React.ReactNode;
}

export function DropdownMenu({
  trigger,
  align = "right",
  widthClass = "w-72",
  className,
  children,
}: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const close = React.useCallback(() => setOpen(false), []);
  const toggle = React.useCallback(() => setOpen((prev) => !prev), []);

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative inline-flex", className)}>
      {trigger({
        open,
        toggle,
        buttonProps: {
          "aria-expanded": open,
          "aria-haspopup": "menu",
          onClick: toggle,
        },
      })}

      {open && (
        <div
          role="menu"
          className={cn(
            "app-dropdown absolute top-[calc(100%+0.5rem)] z-[var(--z-popover)] overflow-hidden rounded-xl",
            align === "right" ? "right-0" : "left-0",
            widthClass
          )}
        >
          {children({ close })}
        </div>
      )}
    </div>
  );
}
