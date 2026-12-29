import type {
  AsyncTransport,
  MediaKind,
} from "@/types/scanners";

export interface FileConstraintSpec {
  accept: string;
  acceptLabel: string;
  maxSizeMb: number;
  note: string;
}

export const MEDIA_FILE_CONSTRAINTS: Record<MediaKind, FileConstraintSpec> = {
  image: {
    accept: "image/png,image/jpeg,image/webp",
    acceptLabel: "PNG, JPG, WEBP",
    maxSizeMb: 15,
    note: "EXIF & pixel-noise forensics preview only.",
  },
  audio: {
    accept: "audio/mpeg,audio/wav,audio/ogg,audio/mp4",
    acceptLabel: "MP3, WAV, OGG, M4A",
    maxSizeMb: 25,
    note: "Spectral cadence & vocoder screening preview.",
  },
  video: {
    accept: "video/mp4,video/webm,video/quicktime",
    acceptLabel: "MP4, WEBM, MOV",
    maxSizeMb: 50,
    note: "Keyframe flicker & lip-sync alignment preview.",
  },
  document: {
    accept: ".pdf,.doc,.docx,.txt,.csv,.zip",
    acceptLabel: "PDF, DOCX, TXT, CSV, ZIP",
    maxSizeMb: 20,
    note: "MIME, macro & double-extension metadata check.",
  },
};

export const EMAIL_FILE_CONSTRAINTS: FileConstraintSpec = {
  accept: ".eml,.msg,.txt",
  acceptLabel: "EML, MSG, TXT",
  maxSizeMb: 10,
  note: "Raw headers parsed locally; sensitive fields masked.",
};

export interface TransportMeta {
  label: string;
  description: string;
  fillClass: string;
}

export const ASYNC_TRANSPORT_META: Record<AsyncTransport, TransportMeta> = {
  polling: {
    label: "HTTP Polling",
    description: "Status refreshed on timed interval",
    fillClass: "job-fill-polling",
  },
  sse: {
    label: "SSE Stream",
    description: "Live one-way server-sent progress events",
    fillClass: "job-fill-sse",
  },
  websocket: {
    label: "WebSocket",
    description: "Real-time bidirectional task channel",
    fillClass: "job-fill-websocket",
  },
};

export const DEFAULT_EVIDENCE_LIMITATIONS: string[] = [
  "Automated signals are probabilistic risk evidence — not absolute proof of safety or maliciousness.",
  "Outputs marked Unknown or Unverified require manual review before taking irreversible action.",
];
