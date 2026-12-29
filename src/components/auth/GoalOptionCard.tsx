"use client";

import * as React from "react";
import {
  EyeOff,
  FileWarning,
  Film,
  Link2,
  Sparkles,
  Users,
} from "lucide-react";
import type { GoalOption } from "@/data/auth";
import type { ProtectionGoal } from "@/types/app";
import { CheckboxCard } from "@/components/ui/CheckboxCard";

const GOAL_ICONS: Record<ProtectionGoal, React.ReactNode> = {
  phishing: <Link2 className="h-4 w-4" aria-hidden="true" />,
  deepfakes: <Film className="h-4 w-4" aria-hidden="true" />,
  privacy: <EyeOff className="h-4 w-4" aria-hidden="true" />,
  prompts: <Sparkles className="h-4 w-4" aria-hidden="true" />,
  endpoints: <FileWarning className="h-4 w-4" aria-hidden="true" />,
  team_soc: <Users className="h-4 w-4" aria-hidden="true" />,
};

export interface GoalOptionCardProps {
  option: GoalOption;
  selected: boolean;
  onToggle: (id: ProtectionGoal, next: boolean) => void;
}

export function GoalOptionCard({
  option,
  selected,
  onToggle,
}: GoalOptionCardProps) {
  return (
    <CheckboxCard
      checked={selected}
      onChange={(next) => onToggle(option.id, next)}
      title={option.title}
      description={option.description}
      badge={option.badge}
      icon={GOAL_ICONS[option.id]}
      tone={option.id === "deepfakes" || option.id === "prompts" ? "purple" : "cyan"}
    />
  );
}
