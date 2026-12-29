import {
  Activity,
  AlertTriangle,
  Cpu,
  ShieldCheck,
} from "lucide-react";
import { SCORE_GAUGE_DEFAULT, SCORE_STAT_TILES, type StatTileData } from "@/data/home";
import { Badge, Card, ScoreGauge, type ScoreGaugeTone } from "@/components/ui";
import { StatTile } from "./StatTile";

const TILE_ICONS: Record<string, React.ReactNode> = {
  blocked: <ShieldCheck className="h-3.5 w-3.5" />,
  deepfakes: <Cpu className="h-3.5 w-3.5" />,
  latency: <Activity className="h-3.5 w-3.5" />,
  escalations: <AlertTriangle className="h-3.5 w-3.5" />,
};

export interface ScoreGaugeCardProps {
  score?: number;
  statusLabel?: string;
  sublabel?: string;
  tone?: ScoreGaugeTone;
  isScanning?: boolean;
  stats?: StatTileData[];
  className?: string;
}

export function ScoreGaugeCard({
  score = SCORE_GAUGE_DEFAULT.score,
  statusLabel = SCORE_GAUGE_DEFAULT.statusBadge,
  sublabel = SCORE_GAUGE_DEFAULT.sublabel,
  tone = "brand",
  isScanning = false,
  stats = SCORE_STAT_TILES,
  className,
}: ScoreGaugeCardProps) {
  return (
    <Card
      variant="glass"
      padding="lg"
      className={
        className
          ? `overflow-hidden ${className}`
          : "overflow-hidden border-border-default shadow-xl"
      }
    >
      {/* Top gradient edge line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-brand opacity-70"
      />

      {/* Card Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-text-primary">
            Security Posture
          </span>
          <span className="font-mono text-[11px] text-text-muted">
            {SCORE_GAUGE_DEFAULT.environment}
          </span>
        </div>
        <Badge
          variant={isScanning ? "purple" : tone === "danger" ? "danger" : "cyan"}
          size="sm"
          dot
          pulse
        >
          {isScanning ? "Scanning" : statusLabel}
        </Badge>
      </div>

      {/* Live Radial Trust Gauge */}
      <div className="my-5 flex items-center justify-center">
        <ScoreGauge
          value={score}
          size={212}
          strokeWidth={14}
          label={SCORE_GAUGE_DEFAULT.label}
          sublabel={isScanning ? "Analyzing input..." : sublabel}
          tone={isScanning ? "cyan" : tone}
          isScanning={isScanning}
        />
      </div>

      {/* 2x2 Mini Stat Tiles */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <StatTile
            key={stat.id}
            label={stat.label}
            value={stat.value}
            delta={stat.delta}
            tone={stat.tone}
            icon={TILE_ICONS[stat.id]}
          />
        ))}
      </div>

      {/* Card Footer Meta */}
      <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3.5 text-[11px] text-text-muted">
        <span className="font-mono">{SCORE_GAUGE_DEFAULT.lastUpdated}</span>
        <span className="font-mono text-cyan-300">99.98% uptime</span>
      </div>
    </Card>
  );
}
