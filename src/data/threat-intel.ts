import type { ScannerRiskLevel } from "@/types/scanners";

export type IndicatorKind = "domain" | "url" | "hash" | "ip";

export interface ThreatFeedProvider {
  id: string;
  name: string;
  status: "fresh" | "stale" | "quota_limited";
  lastSync: string;
  quotaNote: string;
}

export const THREAT_FEED_PROVIDERS: ThreatFeedProvider[] = [
  {
    id: "urlhaus",
    name: "URLhaus Feed",
    status: "fresh",
    lastSync: "2 min ago",
    quotaNote: "100% quota",
  },
  {
    id: "vt-preview",
    name: "VirusTotal (Mock)",
    status: "quota_limited",
    lastSync: "14 min ago",
    quotaNote: "4/4 req/min",
  },
  {
    id: "abuseipdb",
    name: "AbuseIPDB (Mock)",
    status: "fresh",
    lastSync: "6 min ago",
    quotaNote: "820/1000 left",
  },
  {
    id: "otx",
    name: "AlienVault OTX",
    status: "stale",
    lastSync: "18 hr ago",
    quotaNote: "Sync delayed",
  },
];

export interface ThreatIndicatorRecord {
  id: string;
  indicator: string;
  kind: IndicatorKind;
  riskLevel: ScannerRiskLevel;
  classification: string;
  source: string;
  reliability: "A · High" | "B · Moderate" | "C · Limited";
  freshness: string;
  stale: boolean;
  confidencePercent: number;
}

export const THREAT_INDICATORS: ThreatIndicatorRecord[] = [
  {
    id: "ioc-01",
    indicator: "micros0ft-verify-auth.example",
    kind: "domain",
    riskLevel: "critical",
    classification: "Brand Impersonation / Phishing",
    source: "URLhaus Feed",
    reliability: "A · High",
    freshness: "4 min ago",
    stale: false,
    confidencePercent: 96,
  },
  {
    id: "ioc-02",
    indicator: "https://bit.ly/pkg-demo-fee?token=[REDACTED]",
    kind: "url",
    riskLevel: "high",
    classification: "Courier Smishing Redirect",
    source: "VirusTotal (Mock)",
    reliability: "A · High",
    freshness: "22 min ago",
    stale: false,
    confidencePercent: 91,
  },
  {
    id: "ioc-03",
    indicator: "203.0.113.42",
    kind: "ip",
    riskLevel: "high",
    classification: "Credential Stuffing Relay",
    source: "AbuseIPDB (Mock)",
    reliability: "B · Moderate",
    freshness: "35 min ago",
    stale: false,
    confidencePercent: 84,
  },
  {
    id: "ioc-04",
    indicator: "e3b0c44298fc1c149afbf4c8996fb924…(sample)",
    kind: "hash",
    riskLevel: "medium",
    classification: "Archived Macro Dropper Sample",
    source: "AlienVault OTX",
    reliability: "B · Moderate",
    freshness: "19 hr ago",
    stale: true,
    confidencePercent: 68,
  },
  {
    id: "ioc-05",
    indicator: "billing-m1crosoft-invoices.example",
    kind: "domain",
    riskLevel: "critical",
    classification: "Invoice BEC Lookalike",
    source: "URLhaus Feed",
    reliability: "A · High",
    freshness: "1 hr ago",
    stale: false,
    confidencePercent: 94,
  },
  {
    id: "ioc-06",
    indicator: "198.51.100.77",
    kind: "ip",
    riskLevel: "unknown",
    classification: "Unverified Scanner Host",
    source: "AlienVault OTX",
    reliability: "C · Limited",
    freshness: "2 days ago",
    stale: true,
    confidencePercent: 41,
  },
];
