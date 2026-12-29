import { Calendar, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  PlatformPolicyProfile,
  PolicyRating,
} from "@/data/ai-advisor";
import { Badge, Card } from "@/components/ui";

const RATING_CLASSES: Record<PolicyRating, string> = {
  pass: "policy-badge-pass",
  warn: "policy-badge-warn",
  block: "policy-badge-block",
};

const OVERALL_LABEL: Record<PolicyRating, string> = {
  pass: "Recommended w/ Controls",
  warn: "Caution · Opt-Out Req",
  block: "High Exposure Risk",
};

function renderRatingIcon(rating: PolicyRating) {
  if (rating === "pass") {
    return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  if (rating === "warn") {
    return <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  return <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

export interface PlatformPolicyCardProps {
  profile: PlatformPolicyProfile;
}

export function PlatformPolicyCard({ profile }: PlatformPolicyCardProps) {
  const rows = [
    { name: "Data Retention", data: profile.dataRetention },
    { name: "Training Opt-Out", data: profile.trainingOptOut },
    { name: "Deletion Policy", data: profile.deletionPolicy },
    { name: "Uploaded Files", data: profile.fileHandling },
  ];

  return (
    <Card variant="default" padding="none" className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle px-5 py-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
            {profile.provider} · {profile.tierSummary}
          </p>
          <h2 className="mt-1 text-base font-semibold text-text-primary">
            {profile.name}
          </h2>
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap",
            RATING_CLASSES[profile.overallRating]
          )}
        >
          {renderRatingIcon(profile.overallRating)}
          {OVERALL_LABEL[profile.overallRating]}
        </span>
      </div>

      {/* Policy Comparison Rows */}
      <div className="flex-1 divide-y divide-border-subtle px-5">
        {rows.map((row) => (
          <div key={row.name} className="py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-text-primary">
                {row.name}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
                  RATING_CLASSES[row.data.rating]
                )}
              >
                {renderRatingIcon(row.data.rating)}
                {row.data.label}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
              {row.data.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Consumer vs Enterprise + Footer */}
      <div className="flex flex-col gap-3 border-t border-border-subtle bg-bg-elevated/70 px-5 py-4 text-xs">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300">
            Consumer vs. Enterprise
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
            {profile.consumerVsEnterprise}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-text-muted">
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {profile.sourceDate}
          </span>
          <Badge variant="default" size="sm">
            Max: {profile.maxSensitivity}
          </Badge>
        </div>

        <p className="rounded-lg border border-border-warning/35 bg-warning-soft/25 px-3 py-2 text-[11px] text-text-secondary">
          <strong className="font-semibold text-warning-400">Limitation:</strong>{" "}
          {profile.limitations}
        </p>
      </div>
    </Card>
  );
}
