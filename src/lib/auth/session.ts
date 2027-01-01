import type { Session as SupabaseSession, User as SupabaseUser } from "@supabase/supabase-js";
import { getEnvConfig } from "@/lib/env";
import { AUTH_STORAGE_KEY } from "@/data/auth";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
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
export const BACKEND_API_ORIGIN = "https://sachet-backend-n5fd.onrender.com";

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
    // Non-sensitive middleware presence marker; real auth tokens are sent as Authorization: Bearer.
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

    const sessionCandidate = parsed.session ?? parsed;
    if (
      sessionCandidate &&
      sessionCandidate.status === "authenticated" &&
      sessionCandidate.user
    ) {
      const accessToken =
        parsed.tokens?.accessToken ??
        sessionCandidate.accessToken ??
        window.localStorage.getItem(DIRECT_TOKEN_STORAGE_KEY) ??
        null;

      if (!accessToken || accessToken.startsWith("mock_tok_")) {
        return { session: null, tokens: null };
      }

      const normalizedSession: SessionState = {
        status: "authenticated",
        user: sessionCandidate.user,
        onboardingComplete: Boolean(sessionCandidate.onboardingComplete),
        preferences: sessionCandidate.preferences ?? null,
        accessToken,
        lastAuthenticatedAt:
          sessionCandidate.lastAuthenticatedAt ?? new Date().toISOString(),
      };

      const tokens: StoredTokenPair = parsed.tokens ?? {
        accessToken,
        refreshToken: null,
        expiresAt: null,
      };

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
  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function mapSupabaseUser(
  raw: SupabaseUser,
  fallbackEmail: string,
  fallbackName?: string,
  fallbackOrganization?: string
): User {
  const email = raw.email ?? fallbackEmail;
  const metadata = raw.user_metadata ?? {};
  const metaName =
    typeof metadata.full_name === "string"
      ? metadata.full_name
      : typeof metadata.name === "string"
        ? metadata.name
        : undefined;
  const fullName =
    metaName ??
    fallbackName ??
    email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const organization =
    typeof metadata.organization === "string"
      ? metadata.organization
      : fallbackOrganization;

  const roleCandidate =
    typeof metadata.role === "string" ? metadata.role : "analyst";
  const role: User["role"] =
    roleCandidate === "admin" ||
    roleCandidate === "analyst" ||
    roleCandidate === "individual"
      ? roleCandidate
      : "analyst";

  return {
    id: raw.id,
    name: fullName,
    email,
    role,
    organization,
    avatarInitials: deriveInitials(fullName),
    createdAt: raw.created_at ?? new Date().toISOString(),
  };
}

function toTokenPair(session: SupabaseSession): StoredTokenPair {
  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token ?? null,
    expiresAt: session.expires_at ? session.expires_at * 1000 : null,
  };
}

/** Reads the current real Supabase session access token (never a mock token). */
export async function getActiveSupabaseAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const supabase = getSupabaseBrowserClient();
    const { data, error } = await supabase.auth.getSession();
    if (!error && data.session?.access_token) {
      window.localStorage.setItem(
        DIRECT_TOKEN_STORAGE_KEY,
        data.session.access_token
      );
      return data.session.access_token;
    }
  } catch {
    // Fall back to registered handler or stored real token below
  }
  const fromHandler = activeHandlers?.getAccessToken();
  if (fromHandler && !fromHandler.startsWith("mock_tok_")) {
    return fromHandler;
  }
  const stored = window.localStorage.getItem(DIRECT_TOKEN_STORAGE_KEY);
  return stored && !stored.startsWith("mock_tok_") ? stored : null;
}

export async function liveSignInWithSupabase(
  email: string,
  password: string
): Promise<{ user: User; tokens: StoredTokenPair }> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session || !data.user) {
    throw new Error(error?.message || "Invalid email or password.");
  }

  return {
    user: mapSupabaseUser(data.user, email),
    tokens: toTokenPair(data.session),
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
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        full_name: input.name,
        organization: input.organization?.trim() || undefined,
      },
    },
  });

  if (error || !data.user) {
    throw new Error(error?.message || "Registration failed.");
  }

  return {
    user: mapSupabaseUser(
      data.user,
      input.email,
      input.name,
      input.organization?.trim() || undefined
    ),
    tokens: data.session ? toTokenPair(data.session) : null,
    confirmationRequired: !data.session,
  };
}

export async function liveRefreshSupabaseToken(
  refreshToken?: string | null
): Promise<StoredTokenPair | null> {
  try {
    const supabase = getSupabaseBrowserClient();
    const { data, error } = refreshToken
      ? await supabase.auth.refreshSession({ refresh_token: refreshToken })
      : await supabase.auth.refreshSession();

    if (error || !data.session) {
      return null;
    }

    return toTokenPair(data.session);
  } catch {
    return null;
  }
}

export async function liveSignOutFromSupabase(
  accessToken?: string | null
): Promise<void> {
  void accessToken;
  try {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
  } catch {
    // Best-effort remote sign-out
  }
}
