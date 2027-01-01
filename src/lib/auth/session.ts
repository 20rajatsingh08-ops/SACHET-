import { getEnvConfig, validateLiveEnv } from "@/lib/env";
import { AUTH_STORAGE_KEY } from "@/data/auth";
import type { SessionState, User } from "@/types/app";

export interface StoredTokenPair {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number | null;
}

export interface AuthAdapterHandlers {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
  onSessionExpired: () => void;
}

let activeHandlers: AuthAdapterHandlers | null = null;

const DIRECT_TOKEN_STORAGE_KEY = "sachet_access_token";
const DEFAULT_API_BASE_URL = "https://sachet-backend-n5fd.onrender.com";

/** Registers session callbacks for apiRequest() without circular imports. */
export function registerAuthHandlers(handlers: AuthAdapterHandlers | null): void {
  activeHandlers = handlers;
}

export function getRegisteredAuthHandlers(): AuthAdapterHandlers | null {
  return activeHandlers;
}

function setClientMarkerCookie(cookieName: string, active: boolean): void {
  if (typeof document === "undefined") return;
  if (active) {
    // Non-sensitive middleware presence marker; real auth tokens should use HttpOnly cookies from FastAPI.
    document.cookie = `${cookieName}=1; path=/; SameSite=Lax; max-age=86400`;
  } else {
    document.cookie = `${cookieName}=; path=/; SameSite=Lax; max-age=0`;
  }
}

function resolveApiBaseUrl(): string {
  const env = getEnvConfig() as ReturnType<typeof getEnvConfig> & {
    apiBaseUrl?: string;
    apiUrl?: string;
  };
  const raw =
    env.apiBaseUrl ??
    env.apiUrl ??
    (typeof process !== "undefined"
      ? process.env.NEXT_PUBLIC_API_BASE_URL
      : undefined) ??
    DEFAULT_API_BASE_URL;

  return raw.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
}

export function readStoredSession(): {
  session: SessionState | null;
  tokens: StoredTokenPair | null;
} {
  if (typeof window === "undefined") return { session: null, tokens: null };

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { session: null, tokens: null };
    const parsed = JSON.parse(raw) as {
      session?: Partial<SessionState>;
      tokens?: StoredTokenPair | null;
    } & Partial<SessionState>;

    // Support both legacy flat SessionState and wrapped { session, tokens } shapes
    const sessionCandidate = parsed.session ?? parsed;
    if (
      sessionCandidate &&
      sessionCandidate.status === "authenticated" &&
      sessionCandidate.user
    ) {
      const normalizedSession: SessionState = {
        status: "authenticated",
        user: sessionCandidate.user,
        onboardingComplete: Boolean(sessionCandidate.onboardingComplete),
        preferences: sessionCandidate.preferences ?? null,
        accessToken:
          parsed.tokens?.accessToken ??
          sessionCandidate.accessToken ??
          window.localStorage.getItem(DIRECT_TOKEN_STORAGE_KEY) ??
          null,
        lastAuthenticatedAt:
          sessionCandidate.lastAuthenticatedAt ?? new Date().toISOString(),
      };

      const tokens: StoredTokenPair | null =
        parsed.tokens ??
        (normalizedSession.accessToken
          ? {
            accessToken: normalizedSession.accessToken,
            refreshToken: null,
            expiresAt: null,
          }
          : null);

      return { session: normalizedSession, tokens };
    }
    return { session: null, tokens: null };
  } catch {
    return { session: null, tokens: null };
  }
}

export function persistAuthState(
  session: SessionState | null,
  tokens: StoredTokenPair | null
): void {
  if (typeof window === "undefined") return;
  const { authCookieName } = getEnvConfig();

  try {
    if (session && session.status === "authenticated" && session.user) {
      window.localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ session, tokens })
      );
      const token = tokens?.accessToken ?? session.accessToken;
      if (token) {
        window.localStorage.setItem(DIRECT_TOKEN_STORAGE_KEY, token);
      }
      setClientMarkerCookie(authCookieName, true);
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.localStorage.removeItem(DIRECT_TOKEN_STORAGE_KEY);
      setClientMarkerCookie(authCookieName, false);
    }
  } catch {
    // Ignore storage quota/privacy-mode errors
  }
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface BackendUserPayload {
  id?: string | number;
  email?: string;
  name?: string;
  full_name?: string;
  role?: User["role"];
  organization?: string;
  user_metadata?: Record<string, unknown>;
  created_at?: string;
}

interface BackendAuthResponse {
  access_token?: string;
  accessToken?: string;
  token?: string;
  refresh_token?: string;
  refreshToken?: string;
  expires_in?: number;
  expiresIn?: number;
  user?: BackendUserPayload;
  data?: {
    access_token?: string;
  accessToken?: string;
    token?: string;
    refresh_token?: string;
  refreshToken?: string;
    expires_in?: number;
  expiresIn?: number;
    user?: BackendUserPayload;
  };
  id?: string | number;
  email?: string;
  name?: string;
  full_name?: string;
  organization?: string;
  detail?: string | Array<{ msg?: string }>;
  message?: string;
}

function extractErrorMessage(payload: BackendAuthResponse, fallback: string): string {
  if (typeof payload.detail === "string" && payload.detail.trim()) {
    return payload.detail;
  }
  if (Array.isArray(payload.detail) && payload.detail.length > 0) {
    const msgs = payload.detail.map((d) => d?.msg).filter(Boolean);
    if (msgs.length > 0) return msgs.join(", ");
  }
  if (payload.message && payload.message.trim()) {
    return payload.message;
  }
  return fallback;
}

function mapBackendUser(
  raw: BackendUserPayload,
  fallbackEmail: string,
  fallbackName?: string
): User {
  const email = raw.email ?? fallbackEmail;
  const metaName =
    typeof raw.user_metadata?.full_name === "string"
      ? raw.user_metadata.full_name
      : undefined;
  const fullName =
    raw.full_name ??
    raw.name ??
    metaName ??
    fallbackName ??
    email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const organization =
    raw.organization ??
    (typeof raw.user_metadata?.organization === "string"
      ? raw.user_metadata.organization
      : undefined);

  return {
    id: String(raw.id ?? email),
    name: fullName,
    email,
    role: raw.role ?? "analyst",
    organization,
    avatarInitials: deriveInitials(fullName),
    createdAt: raw.created_at ?? new Date().toISOString(),
  };
}

async function fetchCurrentUser(
  baseUrl: string,
  accessToken: string,
  fallbackEmail: string,
  fallbackName?: string
): Promise<User> {
  const res = await fetch(`${baseUrl}/api/v1/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    credentials: "include",
  });

  if (!res.ok) {
    return mapBackendUser({ email: fallbackEmail }, fallbackEmail, fallbackName);
  }

  const data = (await res.json().catch(() => ({}))) as BackendAuthResponse;
  const rawUser = data.user ?? data.data?.user ?? data;
  return mapBackendUser(rawUser, fallbackEmail, fallbackName);
}

export async function liveSignInWithSupabase(
  email: string,
  password: string
): Promise<{ user: User; tokens: StoredTokenPair }> {
  const env = getEnvConfig();
  const validation = validateLiveEnv(env);
  if (!validation.valid && !resolveApiBaseUrl()) {
    throw new Error(validation.message ?? "Missing live auth configuration.");
  }

  const baseUrl = resolveApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });

  const payload = (await response.json().catch(() => ({}))) as BackendAuthResponse;
  const accessToken =
    payload.accessToken ??
    payload.access_token ??
    payload.token ??
    payload.data?.access_token ??
    payload.data?.token ??
    null;

  if (!response.ok || !accessToken) {
    throw new Error(extractErrorMessage(payload, "Invalid email or password."));
  }

  const rawUser = payload.user ?? payload.data?.user;
  const user = rawUser
    ? mapBackendUser(rawUser, email)
    : await fetchCurrentUser(baseUrl, accessToken, email);

  const expiresIn = payload.expiresIn ?? payload.expires_in ?? payload.data?.expires_in;
  const refreshToken =
    payload.refreshToken ?? payload.refresh_token ?? payload.data?.refresh_token ?? null;

  return {
    user,
    tokens: {
      accessToken,
      refreshToken,
      expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : null,
    },
  };
}

export async function liveSignUpWithSupabase(input: {
  name: string;
  email: string;
  password: string;
  organization?: string;
}): Promise<{
  user: User;
  tokens: StoredTokenPair | null;
  confirmationRequired: boolean;
}> {
  const env = getEnvConfig();
  const validation = validateLiveEnv(env);
  if (!validation.valid && !resolveApiBaseUrl()) {
    throw new Error(validation.message ?? "Missing live auth configuration.");
  }

  const baseUrl = resolveApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      name: input.name,
      full_name: input.name,
      email: input.email,
      password: input.password,
      organization: input.organization,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as BackendAuthResponse;

  if (!response.ok) {
    throw new Error(extractErrorMessage(payload, "Registration failed."));
  }

  const accessToken =
    payload.accessToken ??
    payload.access_token ??
    payload.token ??
    payload.data?.access_token ??
    payload.data?.token ??
    null;

  // If register creates the user without returning a token, sign in automatically.
  if (!accessToken) {
    try {
      const loginResult = await liveSignInWithSupabase(input.email, input.password);
      return {
        user: loginResult.user,
        tokens: loginResult.tokens,
        confirmationRequired: false,
      };
    } catch {
      // Fall through if email confirmation is required by backend
    }
  }

  const rawUser = payload.user ?? payload.data?.user ?? payload;
  const user = mapBackendUser(rawUser, input.email, input.name);
  const expiresIn = payload.expiresIn ?? payload.expires_in ?? payload.data?.expires_in;
  const refreshToken =
    payload.refreshToken ?? payload.refresh_token ?? payload.data?.refresh_token ?? null;

  return {
    user,
    tokens: accessToken
      ? {
        accessToken,
        refreshToken,
        expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : null,
      }
      : null,
    confirmationRequired: !accessToken,
  };
}

export async function liveRefreshSupabaseToken(refreshToken?: string | null): Promise<StoredTokenPair | null> { void refreshToken;
  // Backend OpenAPI exposes /api/v1/auth/login and /api/v1/auth/me (no separate refresh route).
  return null;
}

export async function liveSignOutFromSupabase(
  accessToken: string | null
): Promise<void> {
  const baseUrl = resolveApiBaseUrl();
  if (!accessToken || !baseUrl) return;

  try {
    await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      credentials: "include",
    });
  } catch {
    // Best-effort remote sign-out
  }
}