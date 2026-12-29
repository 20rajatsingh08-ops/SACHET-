import { getApiBaseUrl, isMockApiEnabled } from "@/lib/env";
import { getRegisteredAuthHandlers } from "@/lib/auth/session";
import {
  MEDIA_PIPELINE_STAGES,
  buildMockMediaResult,
} from "@/data/media-scanner";
import type {
  AsyncJobState,
  AsyncTransport,
  MediaKind,
  MediaScanResult,
} from "@/types/scanners";

export interface MediaJobStartResponse {
  taskId: string;
  statusUrl: string;
  streamUrl: string;
}

export type MediaJobStage =
  | "queued"
  | "metadata"
  | "frame_sampling"
  | "audio_analysis"
  | "complete"
  | "error"
  | "timeout"
  | "unknown";

export interface MediaJobUpdate {
  taskId: string;
  transport: AsyncTransport;
  state: AsyncJobState;
  stage: MediaJobStage;
  progress: number;
  message: string;
  degraded?: boolean;
  reconnectAttempt?: number;
  result?: MediaScanResult;
}

export interface PersistedMediaJob {
  taskId: string;
  statusUrl: string;
  streamUrl: string;
  transport: AsyncTransport;
  mediaKind: MediaKind;
  fileName: string;
  startedAt: number;
}

export interface MediaJobController {
  cancel: () => void;
}

const SESSION_KEY = "cyberguard_active_media_job_v1";
const MAX_RECONNECT_ATTEMPTS = 3;
const MAX_JOB_DURATION_MS = 120_000;
const BASE_POLL_INTERVAL_MS = 1_500;
const WS_HEARTBEAT_MS = 15_000;

export function saveActiveMediaJob(job: PersistedMediaJob): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(job));
  } catch {
    // Ignore storage restriction errors
  }
}

export function readActiveMediaJob(): PersistedMediaJob | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedMediaJob;
    // Expire stale resume records older than 2 minutes
    if (!parsed?.taskId || Date.now() - parsed.startedAt > MAX_JOB_DURATION_MS) {
      clearActiveMediaJob();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveMediaJob(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

function buildAuthHeaders(): Record<string, string> {
  const token = getRegisteredAuthHandlers()?.getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function toWebSocketUrl(rawUrl: string): string {
  if (rawUrl.startsWith("ws://") || rawUrl.startsWith("wss://")) return rawUrl;
  if (rawUrl.startsWith("https://")) return rawUrl.replace("https://", "wss://");
  if (rawUrl.startsWith("http://")) return rawUrl.replace("http://", "ws://");
  if (typeof window === "undefined") return rawUrl;
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${proto}//${window.location.host}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
}

/**
 * Initiates a media scan job via POST /api/v1/scans/media.
 * In mock mode, returns synthetic { taskId, statusUrl, streamUrl }.
 */
export async function startMediaScanJob(
  file: File,
  mediaKind: MediaKind,
  transport: AsyncTransport
): Promise<MediaJobStartResponse> {
  if (isMockApiEnabled()) {
    const taskId = `med_${Date.now().toString(36).slice(-6)}`;
    return {
      taskId,
      statusUrl: `${getApiBaseUrl()}/scans/media/${taskId}`,
      streamUrl: `${getApiBaseUrl()}/scans/media/${taskId}/stream?transport=${transport}`,
    };
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("media_kind", mediaKind);
  formData.append("transport", transport);

  const response = await fetch(`${getApiBaseUrl()}/scans/media`, {
    method: "POST",
    credentials: "include",
    headers: buildAuthHeaders(),
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Media upload failed with HTTP ${response.status}.`);
  }

  const data = (await response.json()) as Partial<MediaJobStartResponse>;
  if (!data.taskId || !data.statusUrl) {
    throw new Error("Invalid job response from /api/v1/scans/media.");
  }

  return {
    taskId: data.taskId,
    statusUrl: data.statusUrl,
    streamUrl: data.streamUrl ?? `${data.statusUrl}/stream`,
  };
}

/** Best-effort server cancel notification in live mode. */
async function sendRemoteCancel(statusUrl: string): Promise<void> {
  if (isMockApiEnabled()) return;
  try {
    await fetch(`${statusUrl}/cancel`, {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders(),
    });
  } catch {
    // Ignore cancel network errors
  }
}

/**
 * Subscribes to a media scan job using Polling, SSE, or WebSocket
 * with heartbeat/ping, bounded reconnect backoff, graceful polling fallback,
 * cancel(), and explicit timeout/unknown terminal handling.
 */
export function subscribeToMediaJob(options: {
  job: MediaJobStartResponse;
  preferredTransport: AsyncTransport;
  mediaKind: MediaKind;
  file?: File | null;
  onUpdate: (update: MediaJobUpdate) => void;
}): MediaJobController {
  const { job, preferredTransport, mediaKind, file, onUpdate } = options;

  let disposed = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  let eventSource: EventSource | null = null;
  let socket: WebSocket | null = null;
  const startedAt = Date.now();

  const cleanupTransport = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
    if (socket) {
      try {
        socket.close();
      } catch {
        // Ignore close errors
      }
      socket = null;
    }
  };

  const emitTimeout = (transport: AsyncTransport) => {
    if (disposed) return;
    cleanupTransport();
    clearActiveMediaJob();
    onUpdate({
      taskId: job.taskId,
      transport,
      state: "unknown",
      stage: "timeout",
      progress: 0,
      degraded: true,
      message:
        "Job exceeded polling window without a terminal verdict. Status marked Unknown.",
    });
  };

  // --- Mock preview stream runner ---
  if (isMockApiEnabled()) {
    const stepMs =
      preferredTransport === "websocket"
        ? 450
        : preferredTransport === "sse"
          ? 600
          : 750;
    const mockFile =
      file ?? new File(["preview"], "resumed-sample.bin", { type: "application/octet-stream" });
    const stages: MediaJobStage[] = [
      "metadata",
      "frame_sampling",
      "audio_analysis",
      "complete",
    ];

    let idx = 0;
    const tick = () => {
      if (disposed) return;
      const stageMeta = MEDIA_PIPELINE_STAGES[idx];
      const stageName = stages[idx] ?? "complete";
      const isLast = idx === MEDIA_PIPELINE_STAGES.length - 1;

      onUpdate({
        taskId: job.taskId,
        transport: preferredTransport,
        state: isLast ? "complete" : "running",
        stage: stageName,
        progress: stageMeta.progress,
        message: stageMeta.message,
        result: isLast
          ? { ...buildMockMediaResult(mediaKind, mockFile, preferredTransport), taskId: job.taskId }
          : undefined,
      });

      if (isLast) {
        clearActiveMediaJob();
        return;
      }
      idx += 1;
      timer = setTimeout(tick, stepMs);
    };

    timer = setTimeout(tick, stepMs);
    return {
      cancel: () => {
        disposed = true;
        cleanupTransport();
        clearActiveMediaJob();
        onUpdate({
          taskId: job.taskId,
          transport: preferredTransport,
          state: "canceled",
          stage: "unknown",
          progress: 0,
          message: "Async media screening canceled.",
        });
      },
    };
  }

  // --- Real Polling Adapter (with exponential backoff on transient failures) ---
  const startPolling = (degradedFrom?: AsyncTransport) => {
    let errorCount = 0;

    const poll = async () => {
      if (disposed) return;
      if (Date.now() - startedAt > MAX_JOB_DURATION_MS) {
        emitTimeout("polling");
        return;
      }

      try {
        const res = await fetch(job.statusUrl, {
          credentials: "include",
          headers: buildAuthHeaders(),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        errorCount = 0;
        const payload = (await res.json()) as Partial<MediaJobUpdate>;
        const state = payload.state ?? "running";
        const isTerminal =
          state === "complete" ||
          state === "failed" ||
          state === "canceled" ||
          state === "unknown";

        onUpdate({
          taskId: job.taskId,
          transport: "polling",
          state,
          stage: payload.stage ?? (state === "complete" ? "complete" : "frame_sampling"),
          progress: payload.progress ?? (state === "complete" ? 100 : 40),
          message:
            payload.message ??
            (degradedFrom
              ? `Switched to HTTP Polling fallback after ${degradedFrom.toUpperCase()} interruption.`
              : "Polling scan progress..."),
          degraded: Boolean(degradedFrom),
          result: payload.result,
        });

        if (isTerminal) {
          cleanupTransport();
          clearActiveMediaJob();
          return;
        }

        timer = setTimeout(poll, BASE_POLL_INTERVAL_MS);
      } catch {
        errorCount += 1;
        if (errorCount > MAX_RECONNECT_ATTEMPTS) {
          emitTimeout("polling");
          return;
        }
        const backoff = BASE_POLL_INTERVAL_MS * Math.pow(2, errorCount);
        onUpdate({
          taskId: job.taskId,
          transport: "polling",
          state: "running",
          stage: "queued",
          progress: 0,
          degraded: true,
          reconnectAttempt: errorCount,
          message: `Transient polling error — retrying (${errorCount}/${MAX_RECONNECT_ATTEMPTS})...`,
        });
        timer = setTimeout(poll, Math.min(backoff, 10_000));
      }
    };

    void poll();
  };

  // --- Real SSE (EventSource) Adapter ---
  const startSse = () => {
    let reconnects = 0;
    const namedEvents: MediaJobStage[] = [
      "metadata",
      "frame_sampling",
      "audio_analysis",
      "complete",
      "error",
    ];

    const connect = () => {
      if (disposed) return;
      if (typeof EventSource === "undefined") {
        startPolling("sse");
        return;
      }

      eventSource = new EventSource(job.streamUrl, { withCredentials: true });

      const handlePayload = (stage: MediaJobStage, raw: string) => {
        if (disposed) return;
        try {
          const parsed = JSON.parse(raw) as Partial<MediaJobUpdate>;
          const isDone = stage === "complete" || stage === "error";
          onUpdate({
            taskId: job.taskId,
            transport: "sse",
            state:
              stage === "complete"
                ? "complete"
                : stage === "error"
                  ? "failed"
                  : "running",
            stage,
            progress: parsed.progress ?? (stage === "complete" ? 100 : 50),
            message: parsed.message ?? `Processing stage: ${stage}`,
            result: parsed.result,
          });
          if (isDone) {
            cleanupTransport();
            clearActiveMediaJob();
          }
        } catch {
          // Ignore malformed keepalive frames
        }
      };

      for (const evtName of namedEvents) {
        eventSource.addEventListener(evtName, (evt) => {
          handlePayload(evtName, (evt as MessageEvent).data);
        });
      }

      eventSource.onerror = () => {
        if (disposed) return;
        eventSource?.close();
        eventSource = null;
        reconnects += 1;

        if (reconnects > MAX_RECONNECT_ATTEMPTS) {
          onUpdate({
            taskId: job.taskId,
            transport: "polling",
            state: "running",
            stage: "queued",
            progress: 0,
            degraded: true,
            message: "SSE stream disconnected. Falling back to HTTP Polling...",
          });
          startPolling("sse");
          return;
        }

        const backoff = 800 * Math.pow(2, reconnects - 1);
        onUpdate({
          taskId: job.taskId,
          transport: "sse",
          state: "running",
          stage: "queued",
          progress: 0,
          degraded: true,
          reconnectAttempt: reconnects,
          message: `SSE reconnecting (${reconnects}/${MAX_RECONNECT_ATTEMPTS})...`,
        });
        timer = setTimeout(connect, backoff);
      };
    };

    connect();
  };

  // --- Real WebSocket Adapter (with ping heartbeat & graceful polling fallback) ---
  const startWebSocket = () => {
    let reconnects = 0;

    const connect = () => {
      if (disposed) return;
      if (typeof WebSocket === "undefined") {
        startPolling("websocket");
        return;
      }

      try {
        socket = new WebSocket(toWebSocketUrl(job.streamUrl));
      } catch {
        startPolling("websocket");
        return;
      }

      socket.onopen = () => {
        reconnects = 0;
        heartbeatTimer = setInterval(() => {
          if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "ping" }));
          }
        }, WS_HEARTBEAT_MS);
      };

      socket.onmessage = (event) => {
        if (disposed) return;
        try {
          const parsed = JSON.parse(String(event.data)) as Partial<MediaJobUpdate> & {
            type?: string;
          };
          if (parsed.type === "pong") return;
          const stage = parsed.stage ?? "frame_sampling";
          const state =
            parsed.state ??
            (stage === "complete"
              ? "complete"
              : stage === "error"
                ? "failed"
                : "running");

          onUpdate({
            taskId: job.taskId,
            transport: "websocket",
            state,
            stage,
            progress: parsed.progress ?? (state === "complete" ? 100 : 50),
            message: parsed.message ?? `Stage: ${stage}`,
            result: parsed.result,
          });

          if (state === "complete" || state === "failed" || state === "canceled") {
            cleanupTransport();
            clearActiveMediaJob();
          }
        } catch {
          // Ignore malformed WS frame
        }
      };

      socket.onerror = () => {
        socket?.close();
      };

      socket.onclose = () => {
        if (heartbeatTimer) {
          clearInterval(heartbeatTimer);
          heartbeatTimer = null;
        }
        if (disposed) return;

        reconnects += 1;
        if (reconnects > MAX_RECONNECT_ATTEMPTS) {
          onUpdate({
            taskId: job.taskId,
            transport: "polling",
            state: "running",
            stage: "queued",
            progress: 0,
            degraded: true,
            message: "WebSocket unavailable. Gracefully switched to HTTP Polling.",
          });
          startPolling("websocket");
          return;
        }

        const backoff = 900 * Math.pow(2, reconnects - 1);
        onUpdate({
          taskId: job.taskId,
          transport: "websocket",
          state: "running",
          stage: "queued",
          progress: 0,
          degraded: true,
          reconnectAttempt: reconnects,
          message: `WebSocket reconnecting (${reconnects}/${MAX_RECONNECT_ATTEMPTS})...`,
        });
        timer = setTimeout(connect, backoff);
      };
    };

    connect();
  };

  if (preferredTransport === "websocket") {
    startWebSocket();
  } else if (preferredTransport === "sse") {
    startSse();
  } else {
    startPolling();
  }

  return {
    cancel: () => {
      disposed = true;
      cleanupTransport();
      clearActiveMediaJob();
      void sendRemoteCancel(job.statusUrl);
      onUpdate({
        taskId: job.taskId,
        transport: preferredTransport,
        state: "canceled",
        stage: "unknown",
        progress: 0,
        message: "Async media screening canceled.",
      });
    },
  };
}
