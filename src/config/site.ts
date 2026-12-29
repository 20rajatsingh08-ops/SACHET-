export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export interface FooterLink {
  label: string;
  href: string;
  badge?: string;
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export const SITE_CONFIG = {
  name: "SACHET",
  accentLabel: "AI",
  tagline:
    "Autonomous threat detection, zero-trust enforcement, and AI-driven incident response for modern cloud and enterprise infrastructure.",
  copyright: `© ${new Date().getFullYear()} SACHET, Inc. All rights reserved.`,
  statusLabel: "All Systems Operational",
  cta: {
    signIn: { label: "Sign In", href: "/login" },
    primary: { label: "Open Dashboard", href: "/dashboard" },
  },
} as const;

export const NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Threat Intel", href: "/live", badge: "Live" },
  { label: "Solutions", href: "/#solutions" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Platform",
    links: [
      { label: "AI Threat Engine", href: "#platform" },
      { label: "Endpoint Defense", href: "#endpoints" },
      { label: "Cloud Posture (CSPM)", href: "#cloud" },
      { label: "Identity & Zero Trust", href: "#identity" },
      { label: "Automated Response", href: "#soar", badge: "New" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Enterprise SOC", href: "#enterprise" },
      { label: "FinTech & Banking", href: "#fintech" },
      { label: "Healthcare Compliance", href: "#healthcare" },
      { label: "DevSecOps Teams", href: "#devsecops" },
      { label: "Managed Detection", href: "#mdr" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Threat Research Lab", href: "/#threat-intel" },
      { label: "API Reference", href: "/docs" },
      { label: "Integrations Hub", href: "/integrations" },
      { label: "Open Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About SACHET", href: "#about" },
      { label: "Trust Center", href: "#trust" },
      { label: "Careers", href: "#careers", badge: "Hiring" },
      { label: "Partners", href: "#partners" },
      { label: "Contact Security", href: "#contact" },
    ],
  },
];

export const LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
  { label: "Security & SOC 2", href: "#security" },
  { label: "Cookie Preferences", href: "#cookies" },
];
