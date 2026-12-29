"use client";

import * as React from "react";
import {
  clearActiveMediaJob,
  readActiveMediaJob,
  saveActiveMediaJob,
  startMediaScanJob,
  subscribeToMediaJob,
  type MediaJobController,
  type MediaJobStage,
} from "@/lib/streams/media-job-client";
import type {
  AsyncJobState,
  AsyncTransport,
  MediaKind,
  MediaScanResult,
} from "@/types/scanners";

export interface UseMediaJobStreamReturn {
  taskId: string;
  jobState: AsyncJobState;
  stage: MediaJobStage;
  activeTransport: AsyncTransport;
  progress: number;
  message: string;
  degraded: boolean;
  reconnectAttempt: number;
  resumed: boolean;
  result: MediaScanResult | null;
  start: (file: File, kind: MediaKind, transport: AsyncTransport) => Promise<void>;
  cancel: () => void;
  reset: () => void;
}

export function useMediaJobStream(
  defaultTransport: AsyncTransport = "sse"
): UseMediaJobStreamReturn {
  const [taskId, setTaskId] = React.useState("med_pending");
  const [jobState, setJobState] = React.useState<AsyncJobState>("idle");
  const [stage, setStage] = React.useState<MediaJobStage>("queued");
  const [activeTransport, setActiveTransport] =
    React.useState<AsyncTransport>(defaultTransport);
  const [progress, setProgress] = React.useState(0);
  const [message, setMessage] = React.useState("");
  const [degraded, setDegraded] = React.useState(false);
  const [reconnectAttempt, setReconnectAttempt] = React.useState(0);
  const [resumed, setResumed] = React.useState(false);
  const [result, setResult] = React.useState<MediaScanResult | null>(null);

  const controllerRef = React.useRef<MediaJobController | null>(null);

  const stopActive = React.useCallback(() => {
    controllerRef.current?.cancel();
    controllerRef.current = null;
  }, []);

  // Attempt tab-refresh resume from brief sessionStorage record on mount
  React.useEffect(() => {
    const saved = readActiveMediaJob();
    if (!saved) return;

    setTaskId(saved.taskId);
    setActiveTransport(saved.transport);
    setJobState("running");
    setResumed(true);
    setMessage(`Resuming active job ${saved.taskId} (${saved.fileName})...`);

    controllerRef.current = subscribeToMediaJob({
      job: {
        taskId: saved.taskId,
        statusUrl: saved.statusUrl,
        streamUrl: saved.streamUrl,
      },
      preferredTransport: saved.transport,
      mediaKind: saved.mediaKind,
      onUpdate: (update) => {
        setActiveTransport(update.transport);
        setJobState(update.state);
        setStage(update.stage);
        if (update.progress > 0 || update.state === "complete") {
          setProgress(update.progress);
        }
        setMessage(update.message);
        setDegraded(Boolean(update.degraded));
        setReconnectAttempt(update.reconnectAttempt ?? 0);
        if (update.result) setResult(update.result);
      },
    });

    return () => {
      controllerRef.current?.cancel();
      controllerRef.current = null;
    };
  }, []);

  const start = React.useCallback(
    async (file: File, kind: MediaKind, transport: AsyncTransport) => {
      stopActive();
      setResult(null);
      setResumed(false);
      setDegraded(false);
      setReconnectAttempt(0);
      setActiveTransport(transport);
      setJobState("queued");
      setStage("queued");
      setProgress(6);
      setMessage(`Initiating upload via ${transport.toUpperCase()}...`);

      try {
        const job = await startMediaScanJob(file, kind, transport);
        setTaskId(job.taskId);
        saveActiveMediaJob({
          ...job,
          transport,
          mediaKind: kind,
          fileName: file.name,
          startedAt: Date.now(),
        });

        controllerRef.current = subscribeToMediaJob({
          job,
          preferredTransport: transport,
          mediaKind: kind,
          file,
          onUpdate: (update) => {
            setActiveTransport(update.transport);
            setJobState(update.state);
            setStage(update.stage);
            if (update.progress > 0 || update.state === "complete") {
              setProgress(update.progress);
            }
            setMessage(update.message);
            setDegraded(Boolean(update.degraded));
            setReconnectAttempt(update.reconnectAttempt ?? 0);
            if (update.result) setResult(update.result);
          },
        });
      } catch (err) {
        clearActiveMediaJob();
        setJobState("failed");
        setStage("error");
        setDegraded(true);
        setMessage(
          err instanceof Error
            ? err.message
            : "Failed to initiate media screening job."
        );
      }
    },
    [stopActive]
  );

  const cancel = React.useCallback(() => {
    stopActive();
  }, [stopActive]);

  const reset = React.useCallback(() => {
    stopActive();
    clearActiveMediaJob();
    setTaskId("med_pending");
    setJobState("idle");
    setStage("queued");
    setProgress(0);
    setMessage("");
    setDegraded(false);
    setReconnectAttempt(0);
    setResumed(false);
    setResult(null);
  }, [stopActive]);

  return {
    taskId,
    jobState,
    stage,
    activeTransport,
    progress,
    message,
    degraded,
    reconnectAttempt,
    resumed,
    result,
    start,
    cancel,
    reset,
  };
}
