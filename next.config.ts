import type { NextConfig } from "next";

function toOrigin(raw?: string): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

function toWsOrigin(origin: string): string {
  return origin.startsWith("https://")
    ? origin.replace("https://", "wss://")
    : origin.replace("http://", "ws://");
}

function buildContentSecurityPolicy(): string {
  const apiOrigin = toOrigin(process.env.NEXT_PUBLIC_API_BASE_URL);
  const supabaseOrigin = toOrigin(process.env.NEXT_PUBLIC_SUPABASE_URL);

  const connectSrc = new Set<string>(["'self'"]);
  if (apiOrigin) {
    connectSrc.add(apiOrigin);
    connectSrc.add(toWsOrigin(apiOrigin));
  }
  if (supabaseOrigin) {
    connectSrc.add(supabaseOrigin);
    connectSrc.add(toWsOrigin(supabaseOrigin));
  }

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    `connect-src ${Array.from(connectSrc).join(" ")}`,
  ].join("; ");
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: buildContentSecurityPolicy() },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
