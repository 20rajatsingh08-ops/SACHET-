"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ScrollFlowSectionProps {
  children: React.ReactNode;
  className?: string;
}

export function ScrollFlowSection({
  children,
  className,
}: ScrollFlowSectionProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.94", "start 0.58"],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0.82, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [18, 0]);

  return (
    <motion.div
      ref={ref}
      style={{ opacity, y }}
      className={cn("bg-transparent", className)}
    >
      {children}
    </motion.div>
  );
}
