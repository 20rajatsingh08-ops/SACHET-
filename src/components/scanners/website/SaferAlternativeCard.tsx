import { ExternalLink, ShieldCheck } from "lucide-react";
import { IconBox } from "@/components/ui";

export interface SaferAlternativeCardProps {
  url?: string;
  note: string;
}

export function SaferAlternativeCard({ url, note }: SaferAlternativeCardProps) {
  return (
    <div className="safer-alt-card flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <IconBox tone="success" size="md">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </IconBox>
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Safer Alternative Guidance
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
            {note}
          </p>
          {url && (
            <p className="mt-1.5 font-mono text-xs font-medium text-[var(--safer-alt-text)]">
              {url}
            </p>
          )}
        </div>
      </div>

      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-success bg-bg-elevated px-3.5 text-xs font-semibold text-success-400 transition-colors hover:bg-success-soft focus-ring"
        >
          Open Official
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
