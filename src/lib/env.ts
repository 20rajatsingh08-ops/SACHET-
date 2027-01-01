export interface AppEnvConfig {
  apiBaseUrl: string;
  useMockApi: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  authCookieName: string;
  isProduction: boolean;
}

export interface EnvValidationResult {
  valid: boolean;
  missingVars: string[];
  message: string | null;
}

function normalizeApiBaseUrl(rawUrl: string | undefined): string {
  const base = (
    rawUrl?.trim() || "https://sachet-backend-n5fd.onrender.com"
  ).replace(/\/+$/, "");
  if (base.endsWith("/api/v1")) {
    return base;
  }
  return `${base}/api/v1`;
}

/**
 * Resolves typed public environment variables:
 * - Mock mode is ALWAYS disabled in production and OFF by default in development.
 * - API base URL defaults to https://sachet-backend-n5fd.onrender.com/api/v1.
 */
export function getEnvConfig(): AppEnvConfig {
  const isProduction = process.env.NODE_ENV === "production";
  const rawMockFlag = process.env.NEXT_PUBLIC_USE_MOCK_API?.trim().toLowerCase();

  const useMockApi = !isProduction && rawMockFlag === "true";

  return {
    apiBaseUrl: normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL),
    useMockApi,
    supabaseUrl: (process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "").replace(
      /\/$/,
      ""
    ),
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "",
    authCookieName:
      process.env.NEXT_PUBLIC_AUTH_COOKIE_NAME?.trim() || "cg_session",
    isProduction,
  };
}

export function isMockApiEnabled(): boolean {
  return getEnvConfig().useMockApi;
}

export function getApiBaseUrl(): string {
  return getEnvConfig().apiBaseUrl;
}

export function validateLiveEnv(
  config: AppEnvConfig = getEnvConfig()
): EnvValidationResult {
  if (!config.apiBaseUrl) {
    return {
      valid: false,
      missingVars: ["NEXT_PUBLIC_API_BASE_URL"],
      message:
        "Live API mode is enabled, but NEXT_PUBLIC_API_BASE_URL is missing.",
    };
  }
  return { valid: true, missingVars: [], message: null };
}
