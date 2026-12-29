import type { AlertSeverity } from "@/types/app";

export interface TopbarNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  severity: AlertSeverity;
  unread: boolean;
  href: string;
}

export const INITIAL_NOTIFICATIONS: TopbarNotification[] = [
  {
    id: "ntf-1",
    title: "Lookalike phishing link blocked",
    detail: "micros0ft-verify-auth.example intercepted by Chrome MV3.",
    timestamp: "4 min ago",
    severity: "critical",
    unread: true,
    href: "/incidents",
  },
  {
    id: "ntf-2",
    title: "Prompt injection rule triggered",
    detail: "Blocked system-prompt override pattern in sandbox scan.",
    timestamp: "28 min ago",
    severity: "high",
    unread: true,
    href: "/incidents",
  },
  {
    id: "ntf-3",
    title: "Weekly posture digest ready",
    detail: "Trust score rose +3.2% across monitored modalities.",
    timestamp: "2 hr ago",
    severity: "info",
    unread: false,
    href: "/reports",
  },
];
