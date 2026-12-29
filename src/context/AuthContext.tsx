"use client";

import * as React from "react";
import { getEnvConfig, validateLiveEnv } from "@/lib/env";
import {
  liveRefreshSupabaseToken,
  liveSignInWithSupabase,
  liveSignOutFromSupabase,
  liveSignUpWithSupabase,
  persistAuthState,
  readStoredSession,
  registerAuthHandlers,
  type StoredTokenPair,
} from "@/lib/auth/session";
import { DEMO_USER, EMPTY_SESSION } from "@/data/auth";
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
  authMode: "mock" | "live";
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

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const env = React.useMemo(() => getEnvConfig(), []);
  const envValidation = React.useMemo(() => validateLiveEnv(env), [env]);
  const authMode: "mock" | "live" = env.useMockApi ? "mock" : "live";

  const [session, setSession] = React.useState<SessionState>({
    ...EMPTY_SESSION,
    status: "loading",
  });
  const tokensRef = React.useRef<StoredTokenPair | null>(null);
  const [isHydrated, setIsHydrated] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Hydrate persisted session cleanly on mount
  React.useEffect(() => {
    const restored = readStoredSession();
    if (restored.session) {
      tokensRef.current = restored.tokens;
      setSession(restored.session);
    } else {
      tokensRef.current = null;
      setSession(EMPTY_SESSION);
    }
    setIsHydrated(true);
  }, []);

  const clearError = React.useCallback(() => setError(null), []);

  const logout = React.useCallback(() => {
    const token = tokensRef.current?.accessToken ?? null;
    if (authMode === "live" && token) {
      void liveSignOutFromSupabase(token);
    }
    tokensRef.current = null;
    setError(null);
    setSession(EMPTY_SESSION);
    persistAuthState(null, null);
  }, [authMode]);

  const refreshSession = React.useCallback(async (): Promise<string | null> => {
    if (authMode === "mock") {
      return tokensRef.current?.accessToken ?? null;
    }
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
  }, [authMode]);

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

      if (authMode === "live") {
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
      }

      // Local mock fallback
      await delay(450);
      const isDemoAccount = email === DEMO_USER.email;
      const derivedName = isDemoAccount
        ? DEMO_USER.name
        : email
            .split("@")[0]
            .replace(/[._-]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());

      const user: User = {
        ...DEMO_USER,
        id: isDemoAccount ? DEMO_USER.id : `usr_${Date.now()}`,
        name: derivedName,
        email,
        avatarInitials: deriveInitials(derivedName),
      };

      const tokens: StoredTokenPair = {
        accessToken: `mock_tok_${Date.now()}`,
        refreshToken: `mock_ref_${Date.now()}`,
        expiresAt: Date.now() + 3600 * 1000,
      };

      const nextSession: SessionState = {
        status: "authenticated",
        user,
        onboardingComplete: isDemoAccount,
        preferences: null,
        accessToken: tokens.accessToken,
        lastAuthenticatedAt: new Date().toISOString(),
      };

      tokensRef.current = tokens;
      setSession(nextSession);
      persistAuthState(nextSession, tokens);
      setIsLoading(false);
      return { ok: true };
    },
    [authMode]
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

      if (authMode === "live") {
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
      }

      // Local mock fallback
      await delay(550);
      const user: User = {
        id: `usr_${Date.now()}`,
        name,
        email,
        role: "individual",
        organization: input.organization?.trim() || undefined,
        avatarInitials: deriveInitials(name),
        createdAt: new Date().toISOString(),
      };

      const tokens: StoredTokenPair = {
        accessToken: `mock_tok_${Date.now()}`,
        refreshToken: `mock_ref_${Date.now()}`,
        expiresAt: Date.now() + 3600 * 1000,
      };

      const nextSession: SessionState = {
        status: "authenticated",
        user,
        onboardingComplete: false,
        preferences: null,
        accessToken: tokens.accessToken,
        lastAuthenticatedAt: new Date().toISOString(),
      };

      tokensRef.current = tokens;
      setSession(nextSession);
      persistAuthState(nextSession, tokens);
      setIsLoading(false);
      return { ok: true };
    },
    [authMode]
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
      await delay(350);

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
