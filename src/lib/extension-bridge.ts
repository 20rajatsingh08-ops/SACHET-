"use client";

export interface ExtensionPingResult {
  installed: boolean;
  version?: string;
  connected?: boolean;
}

interface ChromeRuntimeLike {
  sendMessage?: (
    extensionId: string,
    message: unknown,
    callback: (response: unknown) => void
  ) => void;
  lastError?: { message?: string };
}

interface ChromeWindow extends Window {
  chrome?: {
    runtime?: ChromeRuntimeLike;
  };
}

export function getChromeExtensionId(): string {
  return process.env.NEXT_PUBLIC_CHROME_EXTENSION_ID?.trim() || "";
}

export function isChromeMessagingAvailable(): boolean {
  if (typeof window === "undefined") return false;
  const cw = window as ChromeWindow;
  return typeof cw.chrome?.runtime?.sendMessage === "function";
}

async function sendExternalMessage<T>(
  extensionId: string,
  payload: Record<string, unknown>,
  timeoutMs: number = 2500
): Promise<T | null> {
  if (!extensionId || !isChromeMessagingAvailable()) {
    return null;
  }

  const cw = window as ChromeWindow;
  const send = cw.chrome?.runtime?.sendMessage;
  if (!send) return null;

  return new Promise<T | null>((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);

    try {
      send(extensionId, payload, (response) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (cw.chrome?.runtime?.lastError || !response) {
          resolve(null);
          return;
        }
        resolve(response as T);
      });
    } catch {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      }
    }
  });
}

export async function pingCyberGuardExtension(
  extensionId: string = getChromeExtensionId()
): Promise<ExtensionPingResult> {
  const resp = await sendExternalMessage<ExtensionPingResult>(extensionId, {
    type: "PING",
  });
  if (!resp || resp.installed !== true) {
    return { installed: false };
  }
  return resp;
}

export async function linkCyberGuardExtensionSession(
  token: string,
  extensionId: string = getChromeExtensionId()
): Promise<boolean> {
  if (!token) return false;
  const resp = await sendExternalMessage<{ linked?: boolean }>(extensionId, {
    type: "LINK_SESSION",
    token,
  });
  return resp?.linked === true;
}

export async function unlinkCyberGuardExtensionSession(
  extensionId: string = getChromeExtensionId()
): Promise<boolean> {
  const resp = await sendExternalMessage<{ linked?: boolean }>(extensionId, {
    type: "UNLINK_SESSION",
  });
  return resp?.linked === false;
}
