import type {
  AsyncTransport,
  MediaKind,
  MediaScanResult,
} from "@/types/scanners";

export const MEDIA_SCANNER_KINDS: { id: "image" | "audio" | "video"; label: string }[] = [
  { id: "image", label: "Image" },
  { id: "audio", label: "Audio" },
  { id: "video", label: "Video" },
];

export const MEDIA_PIPELINE_STAGES = [
  {
    progress: 22,
    message: "Checking container format, EXIF metadata & compression headers...",
  },
  {
    progress: 56,
    message: "Running frame / audio sampling & synthetic artifact screening...",
  },
  {
    progress: 86,
    message: "Calibrating uncertainty bounds & multi-signal agreement...",
  },
  {
    progress: 100,
    message: "Completed preview assessment with explicit limitations.",
  },
];

export const MEDIA_MANDATORY_DISCLAIMERS: string[] = [
  "No media file can be declared definitely real or definitely fake from a single model.",
  "Treat synthetic probability scores as investigative evidence alongside source verification and provenance checks.",
  "Missing or stripped metadata increases uncertainty rather than proving manipulation.",
];

export function buildMockMediaResult(
  mediaKind: MediaKind,
  file: File,
  transport: AsyncTransport
): MediaScanResult {
  const lowerName = file.name.toLowerCase();
  const isSuspicious = /fake|clone|deepfake|synth|edited|spoof/i.test(lowerName);
  const taskId = `med_${Date.now().toString(36).slice(-6)}`;

  return {
    taskId,
    scanner: "media",
    mediaKind,
    transport,
    jobState: "complete",
    riskLevel: isSuspicious ? "high" : "medium",
    confidencePercent: isSuspicious ? 68 : 52,
    confidenceBand: "moderate",
    trustStatus: isSuspicious ? "evidence-only" : "unverified",
    fileName: file.name,
    fileSizeBytes: file.size,
    mimeType: file.type || "unknown/octet-stream",
    syntheticProbability: isSuspicious ? 74 : 29,
    headline: isSuspicious
      ? "Elevated manipulation indicators — manual review advised"
      : "Inconclusive / low manipulation indicators in preview",
    summary: isSuspicious
      ? "Filename and preview heuristics surfaced possible re-encoding or synthetic cues; independent provenance verification is required."
      : "No strong synthetic signals surfaced in this local preview, but absence of flags does not prove authenticity.",
    artifacts: [
      {
        id: "metadata",
        label: "Metadata & EXIF Integrity",
        status: "unknown",
        detail: "EXIF/capture timestamps are commonly stripped by social platforms and editors.",
      },
      {
        id: "sampling",
        label:
          mediaKind === "audio"
            ? "Spectral & Vocoder Sampling"
            : mediaKind === "video"
              ? "Keyframe Flicker & Lip-Sync"
              : "Compression & Pixel Noise",
        status: isSuspicious ? "flagged" : "normal",
        detail: isSuspicious
          ? "Mock heuristic flagged elevated variance consistent with synthetic smoothing."
          : "No obvious seam or harmonic discontinuities flagged in preview.",
      },
      {
        id: "provenance",
        label: "Content Provenance (C2PA)",
        status: "unknown",
        detail: "No cryptographic C2PA manifest detected in local preview inspection.",
      },
    ],
    evidence: [
      {
        id: "meta-check",
        label: "Local Metadata Read",
        detail: `Validated ${file.type || "unknown MIME"} (${(file.size / 1024).toFixed(1)} KB) without cloud upload.`,
        severity: isSuspicious ? "medium" : "low",
      },
    ],
    unknowns: [
      "Original recording device and unedited master copy unavailable",
      "Real neural deepfake inference requires backend GPU pipeline (not connected in mock preview)",
    ],
    limitations: MEDIA_MANDATORY_DISCLAIMERS,
    recommendations: [
      "Cross-check the source publisher and seek corroborating recordings",
      "Authenticate high-stakes voice or video requests via a secondary channel",
    ],
    createdAt: new Date().toISOString(),
  };
}
