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
      setClientMarkerCookie(authCookieName, true);
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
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

function mapSupabaseUser(raw: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  created_at?: string;
}): User {
  const email = raw.email ?? "user@cyberguard.ai";
  const fullName =
    typeof raw.user_metadata?.full_name === "string"
      ? raw.user_metadata.full_name
      : email
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: raw.id,
    name: fullName,
    email,
    role: "analyst",
    organization:
      typeof raw.user_metadata?.organization === "string"
        ? raw.user_metadata.organization
        : undefined,
    avatarInitials: deriveInitials(fullName),
    createdAt: raw.created_at ?? new Date().toISOString(),
  };
}

interface SupabaseTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  user?: {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
    created_at?: string;
  };
  error_description?: string;
  msg?: string;
}

export async function liveSignInWithSupabase(
  email: string,
  password: string
): Promise<{ user: User; tokens: StoredTokenPair }> {
  const env = getEnvConfig();
  const validation = validateLiveEnv(env);
  if (!validation.valid) {
    throw new Error(validation.message ?? "Missing live auth configuration.");
  }

  const response = await fetch(
    `${env.supabaseUrl}/auth/v1/token?grant_type=password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: env.supabaseAnonKey,
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    }
  );

  const payload = (await response.json().catch(() => ({}))) as SupabaseTokenResponse;

  if (!response.ok || !payload.access_token || !payload.user) {
    throw new Error(
      payload.error_description ??
        payload.msg ??
        "Invalid email or password."
    );
  }

  return {
    user: mapSupabaseUser(payload.user),
    tokens: {
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token ?? null,
      expiresAt: payload.expires_in
        ? Date.now() + payload.expires_in * 1000
        : null,
    },
  };
}

export async function liveSignUpWithSupabase(input: {
  name: string;
  email: string;
  password: string;
  organization?: string;
}): Promise<{ user: User; tokens: StoredTokenPair | null; confirmationRequired: boolean }> {
  const env = getEnvConfig();
  const validation = validateLiveEnv(env);
  if (!validation.valid) {
    throw new Error(validation.message ?? "Missing live auth configuration.");
  }

  const response = await fetch(`${env.supabaseUrl}/auth/v1/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: env.supabaseAnonKey,
    },
    credentials: "include",
    body: JSON.stringify({
      email: input.email,
      password: input.password,
      data: {
        full_name: input.name,
        organization: input.organization,
      },
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as SupabaseTokenResponse & {
    id?: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
  };

  if (!response.ok) {
    throw new Error(
      payload.error_description ?? payload.msg ?? "Registration failed."
    );
  }

  const rawUser = payload.user ?? (payload.id ? { ...payload, id: payload.id } : null);
  if (!rawUser || !rawUser.id) {
    throw new Error("Unexpected auth response while creating account.");
  }

  const hasToken = Boolean(payload.access_token);
  return {
    user: mapSupabaseUser(rawUser),
    tokens: hasToken
      ? {
          accessToken: payload.access_token,
          refreshToken: payload.refresh_token ?? null,
          expiresAt: payload.expires_in
            ? Date.now() + payload.expires_in * 1000
            : null,
        }
      : null,
    confirmationRequired: !hasToken,
  };
}

export async function liveRefreshSupabaseToken(
  refreshToken: string | null
): Promise<StoredTokenPair | null> {
  if (!refreshToken) return null;

  const env = getEnvConfig();
  if (!validateLiveEnv(env).valid) return null;

  try {
    const response = await fetch(
      `${env.supabaseUrl}/auth/v1/token?grant_type=refresh_token`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: env.supabaseAnonKey,
        },
        credentials: "include",
        body: JSON.stringify({ refresh_token: refreshToken }),
      }
    );

    if (!response.ok) return null;
    const payload = (await response.json()) as SupabaseTokenResponse;
    if (!payload.access_token) return null;

    return {
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token ?? refreshToken,
      expiresAt: payload.expires_in
        ? Date.now() + payload.expires_in * 1000
        : null,
    };
  } catch {
    return null;
  }
}

export async function liveSignOutFromSupabase(
  accessToken: string | null
): Promise<void> {
  const env = getEnvConfig();
  if (!accessToken || !env.supabaseUrl || !env.supabaseAnonKey) return;

  try {
    await fetch(`${env.supabaseUrl}/auth/v1/logout`, {
      method: "POST",
      headers: {
        apikey: env.supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      credentials: "include",
    });
  } catch {
    // Best-effort remote sign-out
  }
}
