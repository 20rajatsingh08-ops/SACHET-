"use client";

import * as React from "react";
import { getEnvConfig, validateLiveEnv } from "@/lib/env";
import {
  liveRefreshSupabaseToken,
  liveSignInWithSupabase,
  liveSignOutFromSupabase,
  liveSignUpWithSupabase,
  mapSupabaseUser,
  persistAuthState,
  readStoredSession,
  registerAuthHandlers,
  type StoredTokenPair,
} from "@/lib/auth/session";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { EMPTY_SESSION } from "@/data/auth";
import type {
  AuthActionResult,
  AuthLoginInput,
  AuthRegisterInput,
  OnboardingPreferences,
  SessionState,
  User,
} from "@/types/app";

export interface AuthContextValue {
  session: SessionState;
  user: User | null;
  authMode: "live";
  configError: string | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (input: AuthLoginInput) => Promise<AuthActionResult>;
  register: (input: AuthRegisterInput) => Promise<AuthActionResult>;
  completeOnboarding: (preferences: OnboardingPreferences) => Promise<AuthActionResult>;
  refreshSession: () => Promise<string | null>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const env = React.useMemo(() => getEnvConfig(), []);
  const envValidation = React.useMemo(() => validateLiveEnv(env), [env]);
  const authMode = "live" as const;

  const [session, setSession] = React.useState<SessionState>({
    ...EMPTY_SESSION,
    status: "loading",
  });
  const tokensRef = React.useRef<StoredTokenPair | null>(null);
  const [isHydrated, setIsHydrated] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Hydrate persisted Supabase session and subscribe to auth state changes
  React.useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    const hydrate = async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data } = await supabase.auth.getSession();
        if (!active) return;

        if (data.session?.user && data.session.access_token) {
          const nextTokens: StoredTokenPair = {
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token ?? null,
            expiresAt: data.session.expires_at
              ? data.session.expires_at * 1000
              : null,
          };
          const nextSession: SessionState = {
            status: "authenticated",
            user: mapSupabaseUser(data.session.user, data.session.user.email ?? ""),
            onboardingComplete: true,
            preferences: null,
            accessToken: nextTokens.accessToken,
            lastAuthenticatedAt: new Date().toISOString(),
          };
          tokensRef.current = nextTokens;
          setSession(nextSession);
          persistAuthState(nextSession, nextTokens);
        } else {
          tokensRef.current = null;
          setSession(EMPTY_SESSION);
          persistAuthState(null, null);
        }

        const { data: listener } = supabase.auth.onAuthStateChange(
          (_event, nextSupaSession) => {
            if (!active) return;
            if (nextSupaSession?.user && nextSupaSession.access_token) {
              const nextTokens: StoredTokenPair = {
                accessToken: nextSupaSession.access_token,
                refreshToken: nextSupaSession.refresh_token ?? null,
                expiresAt: nextSupaSession.expires_at
                  ? nextSupaSession.expires_at * 1000
                  : null,
              };
              const nextSession: SessionState = {
                status: "authenticated",
                user: mapSupabaseUser(
                  nextSupaSession.user,
                  nextSupaSession.user.email ?? ""
                ),
                onboardingComplete: true,
                preferences: null,
                accessToken: nextTokens.accessToken,
                lastAuthenticatedAt: new Date().toISOString(),
              };
              tokensRef.current = nextTokens;
              setSession(nextSession);
              persistAuthState(nextSession, nextTokens);
            } else {
              tokensRef.current = null;
              setSession(EMPTY_SESSION);
              persistAuthState(null, null);
            }
          }
        );
        unsubscribe = () => listener.subscription.unsubscribe();
      } catch {
        // Fallback to any non-mock persisted session if client init fails
        const restored = readStoredSession();
        if (active && restored.session) {
          tokensRef.current = restored.tokens;
          setSession(restored.session);
        } else if (active) {
          tokensRef.current = null;
          setSession(EMPTY_SESSION);
        }
      } finally {
        if (active) setIsHydrated(true);
      }
    };

    void hydrate();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const clearError = React.useCallback(() => setError(null), []);

  const logout = React.useCallback(() => {
    const token = tokensRef.current?.accessToken ?? null;
    void liveSignOutFromSupabase(token);
    tokensRef.current = null;
    setError(null);
    setSession(EMPTY_SESSION);
    persistAuthState(null, null);
  }, []);

  const refreshSession = React.useCallback(async (): Promise<string | null> => {
    const nextTokens = await liveRefreshSupabaseToken(
      tokensRef.current?.refreshToken ?? null
    );
    if (!nextTokens) {
      return null;
    }
    tokensRef.current = nextTokens;
    setSession((prev) => {
      if (prev.status !== "authenticated") return prev;
      const updated: SessionState = {
        ...prev,
        accessToken: nextTokens.accessToken,
      };
      persistAuthState(updated, nextTokens);
      return updated;
    });
    return nextTokens.accessToken;
  }, []);

  // Wire apiRequest() 401 refresh/expiry interceptor without circular imports
  React.useEffect(() => {
    registerAuthHandlers({
      getAccessToken: () => tokensRef.current?.accessToken ?? null,
      refreshAccessToken: refreshSession,
      onSessionExpired: logout,
    });
    return () => registerAuthHandlers(null);
  }, [refreshSession, logout]);

  const login = React.useCallback(
    async (input: AuthLoginInput): Promise<AuthActionResult> => {
      setError(null);
      const email = input.email.trim().toLowerCase();

      if (!email || !email.includes("@")) {
        const message = "Enter a valid work or personal email address.";
        setError(message);
        return { ok: false, error: message };
      }

      if (input.password.length < 6) {
        const message = "Password must be at least 6 characters.";
        setError(message);
        return { ok: false, error: message };
      }

      setIsLoading(true);
      try {
        const { user, tokens } = await liveSignInWithSupabase(
          email,
          input.password
        );
        const nextSession: SessionState = {
          status: "authenticated",
          user,
          onboardingComplete: true,
          preferences: null,
          accessToken: tokens.accessToken,
          lastAuthenticatedAt: new Date().toISOString(),
        };
        tokensRef.current = tokens;
        setSession(nextSession);
        persistAuthState(nextSession, tokens);
        return { ok: true };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Authentication failed.";
        setError(message);
        return { ok: false, error: message };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const register = React.useCallback(
    async (input: AuthRegisterInput): Promise<AuthActionResult> => {
      setError(null);
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();

      if (name.length < 2) {
        const message = "Please enter your full name.";
        setError(message);
        return { ok: false, error: message };
      }

      if (!email || !email.includes("@")) {
        const message = "Enter a valid email address.";
        setError(message);
        return { ok: false, error: message };
      }

      if (input.password.length < 8) {
        const message = "Password must be at least 8 characters for new accounts.";
        setError(message);
        return { ok: false, error: message };
      }

      if (!input.acceptedTerms) {
        const message = "Please accept the terms and privacy notice to continue.";
        setError(message);
        return { ok: false, error: message };
      }

      setIsLoading(true);
      try {
        const res = await liveSignUpWithSupabase({
          name,
          email,
          password: input.password,
          organization: input.organization,
        });
        if (res.confirmationRequired || !res.tokens) {
          const info =
            "Account created. Please confirm your email address before signing in.";
          setError(info);
          return { ok: false, error: info };
        }
        const nextSession: SessionState = {
          status: "authenticated",
          user: res.user,
          onboardingComplete: false,
          preferences: null,
          accessToken: res.tokens.accessToken,
          lastAuthenticatedAt: new Date().toISOString(),
        };
        tokensRef.current = res.tokens;
        setSession(nextSession);
        persistAuthState(nextSession, res.tokens);
        return { ok: true };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Registration failed.";
        setError(message);
        return { ok: false, error: message };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const completeOnboarding = React.useCallback(
    async (preferences: OnboardingPreferences): Promise<AuthActionResult> => {
      if (session.status !== "authenticated" || !session.user) {
        const message = "You need to sign in before saving onboarding preferences.";
        setError(message);
        return { ok: false, error: message };
      }

      setError(null);
      setIsLoading(true);

      const completedPreferences: OnboardingPreferences = {
        ...preferences,
        completedAt: new Date().toISOString(),
      };

      const updatedUser: User = {
        ...session.user,
        role: preferences.role,
        organization: preferences.organization.trim() || session.user.organization,
      };

      const nextSession: SessionState = {
        ...session,
        user: updatedUser,
        onboardingComplete: true,
        preferences: completedPreferences,
      };

      setSession(nextSession);
      persistAuthState(nextSession, tokensRef.current);
      setIsLoading(false);
      return { ok: true };
    },
    [session]
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      session,
      user: session.user,
      authMode,
      configError: envValidation.valid ? null : envValidation.message,
      isAuthenticated: session.status === "authenticated" && Boolean(session.user),
      isOnboarded:
        session.status === "authenticated" && session.onboardingComplete,
      isHydrated,
      isLoading,
      error,
      login,
      register,
      completeOnboarding,
      refreshSession,
      logout,
      clearError,
    }),
    [
      session,
      authMode,
      envValidation,
      isHydrated,
      isLoading,
      error,
      login,
      register,
      completeOnboarding,
      refreshSession,
      logout,
      clearError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an <AuthProvider>.");
  }
  return context;
}
