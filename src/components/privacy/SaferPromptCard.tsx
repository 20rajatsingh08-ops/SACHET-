import { Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { CopyTriggerButton } from "./CopyTriggerButton";

export interface SaferPromptCardProps {
  saferPrompt: string;
  riskSummary: string;
}

export function SaferPromptCard({
  saferPrompt,
  riskSummary,
}: SaferPromptCardProps) {
  return (
    <Card variant="glass" padding="md" className="border-border-purple/50">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2.5">
          <Badge variant="purple" size="sm" icon={<Sparkles className="h-3 w-3" />}>
            Generate Safer Prompt
          </Badge>
          <span className="text-xs text-text-secondary">
            AI-ready rewrite with explicit redaction boundaries
          </span>
        </div>

        <CopyTriggerButton
          text={saferPrompt}
          label="Copy Safer Prompt"
          variant="purple"
        />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-text-secondary">
        <strong className="font-semibold text-text-primary">
          Data-Sharing Risk:
        </strong>{" "}
        {riskSummary}
      </p>

      {saferPrompt ? (
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-xl border border-border-subtle bg-bg-void/90 p-4 font-mono text-xs leading-relaxed text-text-secondary">
          {saferPrompt}
        </pre>
      ) : (
        <p className="mt-3 rounded-xl border border-border-subtle bg-bg-elevated px-4 py-5 text-center text-xs text-text-muted">
          Enter text above to generate a sanitized prompt wrapper.
        </p>
      )}
    </Card>
  );
}
