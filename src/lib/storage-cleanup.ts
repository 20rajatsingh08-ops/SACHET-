import { clearActiveMediaJob } from "@/lib/streams/media-job-client";

const DELETED_IDS_KEY = "cyberguard_deleted_ids_v1";
const PURGED_FLAG_KEY = "cyberguard_history_purged_v1";

export function readDeletedIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(DELETED_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function recordDeletedIds(ids: string[]): void {
  if (typeof window === "undefined" || ids.length === 0) return;
  try {
    const current = readDeletedIds();
    ids.forEach((id) => current.add(id));
    window.localStorage.setItem(
      DELETED_IDS_KEY,
      JSON.stringify(Array.from(current))
    );
  } catch {
    // Ignore storage errors
  }
}

export function isHistoryPurged(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PURGED_FLAG_KEY) === "1";
  } catch {
    return false;
  }
}

export function markHistoryPurged(purged: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (purged) {
      window.localStorage.setItem(PURGED_FLAG_KEY, "1");
    } else {
      window.localStorage.removeItem(PURGED_FLAG_KEY);
      window.localStorage.removeItem(DELETED_IDS_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/** Clears local deleted caches, purged flags, and active media job state. */
export function purgeClientHistoryCache(): void {
  clearActiveMediaJob();
  markHistoryPurged(true);
}
