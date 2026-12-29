import { getApiBaseUrl, getEnvConfig, isMockApiEnabled, validateLiveEnv } from "@/lib/env";
import { getRegisteredAuthHandlers } from "@/lib/auth/session";
import { maskSecretsInText } from "@/lib/redaction-guard";
import type {
  ApiEnvelope,
  ApiErrorCode,
  ApiErrorShape,
} from "./contracts";
import type { ValidationResult } from "./validators";

export { getApiBaseUrl, isMockApiEnabled };

export class ApiError extends Error implements ApiErrorShape {
  code: ApiErrorCode;
  status?: number;
  retryable: boolean;
  details?: string;

  constructor(shape: ApiErrorShape) {
    super(maskSecretsInText(shape.message).sanitized);
    this.name = "ApiError";
    this.code = shape.code;
    this.status = shape.status;
    this.retryable = shape.retryable;
    this.details = shape.details
      ? maskSecretsInText(shape.details).sanitized
      : undefined;
  }
}

export interface ApiRequestOptions<T> {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
  signal?: AbortSignal;
  validator?: (payload: unknown) => ValidationResult<T>;
  /** Local fallback factory invoked automatically when NEXT_PUBLIC_USE_MOCK_API=true. */
  mockResolver?: () => T | Promise<T>;
  mockLatencyMs?: number;
  /** Internal flag preventing infinite 401 refresh loops. */
  skipAuthRefresh?: boolean;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    if (signal) {
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(
            new ApiError({
              code: "ABORTED",
              message: "Request canceled.",
              retryable: false,
            })
          );
        },
        { once: true }
      );
    }
  });
}

function makeRequestId(): string {
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function redirectToExpiredLogin(): void {
  if (typeof window === "undefined") return;
  if (!window.location.pathname.startsWith("/login")) {
    window.location.assign("/login?reason=session_expired");
  }
}

/**
 * Typed /api/v1/* request helper featuring:
 * - FastAPI CORS compatibility (`credentials: "include"`, Bearer token header)
 * - 401 interception: one token refresh attempt -> single retry -> redirect to /login?reason=session_expired
 * - Timeout, AbortSignal, bounded exponential backoff on transient 5xx/429/network errors
 * - Runtime schema validation & env-gated mock fallback
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions<T> = {}
): Promise<ApiEnvelope<T>> {
  const {
    method = "GET",
    body,
    headers = {},
    timeoutMs = 10_000,
    retries = 2,
    retryDelayMs = 350,
    signal,
    validator,
    mockResolver,
    mockLatencyMs = 240,
    skipAuthRefresh = false,
  } = options;

  const env = getEnvConfig();

  if (env.useMockApi && mockResolver) {
    if (mockLatencyMs > 0) {
      await sleep(mockLatencyMs, signal);
    }
    const mockData = await mockResolver();
    if (validator) {
      const checked = validator(mockData);
      if (!checked.ok || checked.data === undefined) {
        throw new ApiError({
          code: "VALIDATION_ERROR",
          message: "Mock response failed runtime schema validation.",
          details: checked.error,
          retryable: false,
        });
      }
      return {
        data: checked.data,
        mocked: true,
        requestId: makeRequestId(),
        timestamp: new Date().toISOString(),
      };
    }
    return {
      data: mockData,
      mocked: true,
      requestId: makeRequestId(),
      timestamp: new Date().toISOString(),
    };
  }

  // Fail clearly if live mode is missing required environment variables
  if (!env.useMockApi) {
    const validation = validateLiveEnv(env);
    if (!validation.valid) {
      throw new ApiError({
        code: "UNKNOWN",
        message:
          validation.message ??
          "Live API mode requires backend environment configuration.",
        retryable: false,
      });
    }
  }

  const url = path.startsWith("http")
    ? path
    : `${env.apiBaseUrl}/${path.replace(/^\//, "")}`;

  let attempt = 0;
  let lastError: ApiError | null = null;
  let hasAttemptedRefresh = false;

  while (attempt <= retries) {
    const controller = new AbortController();
    let timedOut = false;

    const timeoutHandle = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    const forwardAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timeoutHandle);
        throw new ApiError({
          code: "ABORTED",
          message: "Request canceled by user.",
          retryable: false,
        });
      }
      signal.addEventListener("abort", forwardAbort, { once: true });
    }

    const authHandlers = getRegisteredAuthHandlers();
    const bearerToken = authHandlers?.getAccessToken();

    try {
      const response = await fetch(url, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutHandle);
      if (signal) signal.removeEventListener("abort", forwardAbort);

      // 401 interception: attempt ONE token refresh and retry once
      if (response.status === 401 && !skipAuthRefresh) {
        if (!hasAttemptedRefresh && authHandlers) {
          hasAttemptedRefresh = true;
          const refreshedToken = await authHandlers.refreshAccessToken();
          if (refreshedToken) {
            continue;
          }
        }
        authHandlers?.onSessionExpired();
        redirectToExpiredLogin();
        throw new ApiError({
          code: "UNAUTHORIZED",
          status: 401,
          message: "Your session expired. Please sign in again.",
          retryable: false,
        });
      }

      if (!response.ok) {
        const isTransient = response.status >= 500 || response.status === 429;
        const code: ApiErrorCode =
          response.status === 403
            ? "UNAUTHORIZED"
            : response.status === 429
              ? "RATE_LIMITED"
              : "HTTP_ERROR";

        throw new ApiError({
          code,
          status: response.status,
          message:
            code === "UNAUTHORIZED"
              ? "You are not authorized to access this resource."
              : code === "RATE_LIMITED"
                ? "API rate limit reached. Please retry shortly."
                : `Server returned HTTP ${response.status}.`,
          retryable: isTransient,
        });
      }

      const rawJson = (await response.json()) as unknown;

      if (validator) {
        const checked = validator(rawJson);
        if (!checked.ok || checked.data === undefined) {
          throw new ApiError({
            code: "VALIDATION_ERROR",
            message: "Unexpected response format from security API.",
            details: checked.error,
            retryable: false,
          });
        }
        return {
          data: checked.data,
          mocked: false,
          requestId: response.headers.get("x-request-id") ?? makeRequestId(),
          timestamp: new Date().toISOString(),
        };
      }

      return {
        data: rawJson as T,
        mocked: false,
        requestId: response.headers.get("x-request-id") ?? makeRequestId(),
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      clearTimeout(timeoutHandle);
      if (signal) signal.removeEventListener("abort", forwardAbort);

      const normalized =
        err instanceof ApiError
          ? err
          : timedOut
            ? new ApiError({
                code: "TIMEOUT",
                message: `Request timed out after ${timeoutMs} ms.`,
                retryable: true,
              })
            : signal?.aborted
              ? new ApiError({
                  code: "ABORTED",
                  message: "Request canceled.",
                  retryable: false,
                })
              : new ApiError({
                  code: "NETWORK_ERROR",
                  message: "Unable to reach the SACHET API service.",
                  details: err instanceof Error ? err.message : undefined,
                  retryable: true,
                });

      lastError = normalized;

      if (!normalized.retryable || attempt === retries) {
        throw normalized;
      }

      const backoff = retryDelayMs * Math.pow(2, attempt);
      attempt += 1;
      await sleep(backoff, signal);
    }
  }

  throw (
    lastError ??
    new ApiError({
      code: "UNKNOWN",
      message: "An unexpected API error occurred.",
      retryable: false,
    })
  );
}
