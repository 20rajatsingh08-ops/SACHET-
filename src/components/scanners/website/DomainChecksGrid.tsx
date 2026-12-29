import { Globe, Lock, ShieldAlert } from "lucide-react";
import type { ExtendedWebsiteResult } from "@/data/website-scanner";
import { Badge, Card, IconBox, InlineAlert } from "@/components/ui";

export interface DomainChecksGridProps {
  result: ExtendedWebsiteResult;
}

export function DomainChecksGrid({ result }: DomainChecksGridProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* DNS / RDAP Card */}
        <Card variant="default" padding="sm">
          <div className="flex items-center justify-between gap-2">
            <IconBox
              tone={
                result.dnsStatus === "suspicious"
                  ? "warning"
                  : result.dnsStatus === "normal"
                    ? "success"
                    : "neutral"
              }
              size="sm"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
            </IconBox>
            <Badge
              variant={
                result.dnsStatus === "suspicious"
                  ? "warning"
                  : result.dnsStatus === "normal"
                    ? "success"
                    : "default"
              }
              size="sm"
            >
              {result.domainAgeDays !== null ? `${result.domainAgeDays}d old` : "Unknown"}
            </Badge>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-text-primary">
            DNS &amp; RDAP Age
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            {result.dnsSummary}
          </p>
        </Card>

        {/* Lookalike Check Card */}
        <Card variant="default" padding="sm">
          <div className="flex items-center justify-between gap-2">
            <IconBox
              tone={
                result.lookalikeStatus === "flagged"
                  ? "danger"
                  : result.lookalikeStatus === "clear"
                    ? "success"
                    : "neutral"
              }
              size="sm"
            >
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            </IconBox>
            <Badge
              variant={
                result.lookalikeStatus === "flagged"
                  ? "danger"
                  : result.lookalikeStatus === "clear"
                    ? "success"
                    : "default"
              }
              size="sm"
            >
              {result.lookalikeStatus === "flagged"
                ? "Impersonation"
                : result.lookalikeStatus === "clear"
                  ? "Clear"
                  : "Unverified"}
            </Badge>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-text-primary">
            Lookalike Domain Check
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            {result.lookalikeSummary}
          </p>
        </Card>

        {/* TLS / HTTPS Card */}
        <Card variant="default" padding="sm">
          <div className="flex items-center justify-between gap-2">
            <IconBox
              tone={
                result.tlsValid === true
                  ? "cyan"
                  : result.tlsValid === false
                    ? "danger"
                    : "neutral"
              }
              size="sm"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
            </IconBox>
            <Badge
              variant={
                result.tlsValid === true
                  ? "cyan"
                  : result.tlsValid === false
                    ? "danger"
                    : "default"
              }
              size="sm"
            >
              {result.tlsValid === true
                ? "TLS Valid"
                : result.tlsValid === false
                  ? "No HTTPS"
                  : "Unverified"}
            </Badge>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-text-primary">
            TLS / HTTPS Transport
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            {result.tlsSummary}
          </p>
        </Card>
      </div>

      {/* Explicit HTTPS caveat notice */}
      <InlineAlert severity="info" title="HTTPS alone does not prove trustworthiness">
        Attackers routinely obtain free, valid TLS certificates for phishing domains.
        Always evaluate domain age, impersonation cues, and redirect destination together.
      </InlineAlert>
    </div>
  );
}
