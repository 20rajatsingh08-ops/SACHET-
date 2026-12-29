"use client";

import * as React from "react";
import {
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
  Mail,
  MessageSquare,
  Mic,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ModalityId, ModalityOption } from "@/data/home";
import { Chip } from "@/components/ui";

const MODALITY_ICONS: Record<ModalityId, React.ReactNode> = {
  url: <Link2 className="h-3.5 w-3.5" />,
  email: <Mail className="h-3.5 w-3.5" />,
  sms: <MessageSquare className="h-3.5 w-3.5" />,
  image: <ImageIcon className="h-3.5 w-3.5" />,
  audio: <Mic className="h-3.5 w-3.5" />,
  video: <Film className="h-3.5 w-3.5" />,
  document: <FileText className="h-3.5 w-3.5" />,
  prompt: <Sparkles className="h-3.5 w-3.5" />,
};

export interface ModalityChipGroupProps {
  modalities: ModalityOption[];
  selectedId: ModalityId;
  onSelect: (id: ModalityId) => void;
  disabled?: boolean;
  className?: string;
}

export function ModalityChipGroup({
  modalities,
  selectedId,
  onSelect,
  disabled = false,
  className,
}: ModalityChipGroupProps) {
  return (
    <div
      role="group"
      aria-label="Select content modality to scan"
      className={cn(
        "flex flex-wrap items-center gap-2",
        className
      )}
    >
      {modalities.map((modality) => (
        <Chip
          key={modality.id}
          active={modality.id === selectedId}
          disabled={disabled}
          icon={MODALITY_ICONS[modality.id]}
          onClick={() => onSelect(modality.id)}
        >
          {modality.label}
        </Chip>
      ))}
    </div>
  );
}
