import type { ExtensionConfigResponse } from "@/lib/api/contracts";
import type { IntegrationConnectionState } from "@/types/app";

export const MOCK_EXTENSION_SETTINGS: ExtensionConfigResponse = {
  installed: true,
  manifestVersion: "V3",
  version: "2.4.1",
  lastHeartbeat: "2 min ago",
  permissions: ["activeTab", "declarativeNetRequest", "downloads", "storage"],
  blockedToday: 14,
  settings: {
    blockLookalikes: true,
    warnDownloads: true,
    localPreScreening: true,
  },
};

export interface IntegrationConnectorItem {
  id: string;
  name: string;
  category: "email" | "messaging" | "feed";
  state: IntegrationConnectionState;
  quotaBadge: string;
  lastSync: string;
  description: string;
  scopes: string[];
  consentEnabled: boolean;
}

export const INITIAL_CONNECTORS: IntegrationConnectorItem[] = [
  {
    id: "gmail-guard",
    name: "Workspace Email Shield",
    category: "email",
    state: "pending",
    quotaBadge: "On-demand only",
    lastSync: "Awaiting consent",
    description:
      "Inspects SPF, DKIM, DMARC headers and body links only when you explicitly trigger a scan.",
    scopes: ["Read message headers (on-demand)", "No auto-send or delete"],
    consentEnabled: false,
  },
  {
    id: "slack-relay",
    name: "Slack Alert Relay",
    category: "messaging",
    state: "disconnected",
    quotaBadge: "Unlimited webhook",
    lastSync: "Not connected",
    description:
      "Posts critical and high-severity incident alerts to your chosen security channel.",
    scopes: ["chat:write (selected channel)", "Zero channel reading"],
    consentEnabled: false,
  },
  {
    id: "urlhaus-feed",
    name: "URLhaus Threat Feed",
    category: "feed",
    state: "connected",
    quotaBadge: "100% quota",
    lastSync: "2 min ago",
    description: "Real-time malicious URL and phishing kit indicator feed.",
    scopes: ["Read-only IOC lookup"],
    consentEnabled: true,
  },
  {
    id: "vt-lookup",
    name: "VirusTotal Lookup (Mock)",
    category: "feed",
    state: "error",
    quotaBadge: "4/4 req/min",
    lastSync: "Rate limited",
    description: "Multi-engine URL and file hash reputation enrichment.",
    scopes: ["Hash/URL lookup only", "No raw file upload"],
    consentEnabled: true,
  },
  {
    id: "abuseipdb-feed",
    name: "AbuseIPDB Feed",
    category: "feed",
    state: "connected",
    quotaBadge: "820/1000 left",
    lastSync: "6 min ago",
    description: "Crowd-sourced IP abuse reports and relay scoring.",
    scopes: ["Read-only IP reputation"],
    consentEnabled: true,
  },
];
