export type AppNavIconKey =
  | "dashboard"
  | "scan"
  | "website"
  | "message"
  | "email"
  | "media"
  | "privacy"
  | "advisor"
  | "threat_intel"
  | "incidents"
  | "history"
  | "reports"
  | "integrations"
  | "settings";

export interface AppNavLink {
  id: string;
  label: string;
  href: string;
  icon: AppNavIconKey;
  badge?: string;
  badgeVariant?: "cyan" | "purple" | "danger" | "default";
}

export interface AppNavGroup {
  id: string;
  label: string;
  items: AppNavLink[];
}

export const APP_NAV_GROUPS: AppNavGroup[] = [
  {
    id: "command-center",
    label: "Command Center",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard",
        icon: "dashboard",
      },
      {
        id: "scan",
        label: "Check Anything",
        href: "/scan",
        icon: "scan",
        badge: "AI",
        badgeVariant: "cyan",
      },
    ],
  },
  {
    id: "scanners",
    label: "Scanners",
    items: [
      {
        id: "website",
        label: "Website",
        href: "/scans/website",
        icon: "website",
      },
      {
        id: "message",
        label: "Message",
        href: "/scans/message",
        icon: "message",
      },
      {
        id: "email",
        label: "Email",
        href: "/scans/email",
        icon: "email",
      },
      {
        id: "media",
        label: "Media",
        href: "/scans/media",
        icon: "media",
        badge: "Beta",
        badgeVariant: "purple",
      },
    ],
  },
  {
    id: "privacy-intel",
    label: "Privacy & Intel",
    items: [
      {
        id: "privacy",
        label: "Privacy Guardian",
        href: "/privacy",
        icon: "privacy",
      },
      {
        id: "advisor",
        label: "AI Advisor",
        href: "/ai-advisor",
        icon: "advisor",
      },
      {
        id: "threat-intel",
        label: "Threat Intel",
        href: "/threat-intel",
        icon: "threat_intel",
        badge: "Live",
        badgeVariant: "cyan",
      },
    ],
  },
  {
    id: "response",
    label: "Response",
    items: [
      {
        id: "incidents",
        label: "Incidents",
        href: "/incidents",
        icon: "incidents",
        badge: "2",
        badgeVariant: "danger",
      },
      {
        id: "history",
        label: "History",
        href: "/history",
        icon: "history",
      },
      {
        id: "reports",
        label: "Reports",
        href: "/reports",
        icon: "reports",
      },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      {
        id: "integrations",
        label: "Integrations",
        href: "/integrations",
        icon: "integrations",
      },
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        icon: "settings",
      },
    ],
  },
];

/** Typed segment label map used by Breadcrumbs.tsx */
export const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  scan: "Check Anything",
  scans: "Scans",
  scanners: "Scanners",
  website: "Website Scanner",
  message: "Message Scanner",
  email: "Email Scanner",
  media: "Media Lab",
  privacy: "Privacy Guardian",
  advisor: "AI Advisor",
  "ai-advisor": "AI Advisor",
  "threat-intel": "Threat Intel",
  incidents: "Incidents",
  history: "History",
  reports: "Reports",
  integrations: "Integrations",
  settings: "Settings",
};
