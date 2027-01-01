"use client";

import * as React from "react";
import { Play, RotateCcw, Sparkles } from "lucide-react";
import {
  DEMO_SCENARIO_OPTIONS,
  type DemoReplayResult,
} from "@/data/demo-scenarios";
import { apiRequest } from "@/lib/api";
import { Badge, Button, Card, Chip, InlineAlert } from "@/components/ui";

export function DemoReplaySelector() {
  const [selectedId, setSelectedId] = React.useState<string>(
    DEMO_SCENARIO_OPTIONS[0].id
  );
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [visibleCount, setVisibleCount] = React.useState(0);
  const [activeReplay, setActiveReplay] = React.useState<DemoReplayResult | null>(
    null
  );
  const [replayError, setReplayError] = React.useState<string | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAnimation = React.useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => () => stopAnimation(), [stopAnimation]);

  const handleReplay = async () => {
    stopAnimation();
    setIsPlaying(true);
    setVisibleCount(0);
    setReplayError(null);

    let replay: DemoReplayResult;
    try {
      const resp = await apiRequest<DemoReplayResult>(
        `/demo/replay/${encodeURIComponent(selectedId)}`,
        {
          method: "POST",
        }
      );
      replay = resp.data;
    } catch (err) {
      setIsPlaying(false);
      setActiveReplay(null);
      setReplayError(
        err instanceof Error
          ? err.message
          : "Demo replay endpoint is not enabled on this backend."
      );
      return;
    }

    setActiveReplay(replay);
    let step = 0;
    timerRef.current = setInterval(() => {
      step += 1;
      setVisibleCount(step);
      if (step >= replay.agentSteps.length) {
        stopAnimation();
        setIsPlaying(false);
      }
    }, 110);
  };

  const handleClear = () => {
    stopAnimation();
    setIsPlaying(false);
    setVisibleCount(0);
    setActiveReplay(null);
  };

  return (
    <Card variant="glass" padding="md" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="purple" size="sm" dot>
            Demo Scenarios (Simulated / Non-Live)
          </Badge>
          <span className="font-mono text-[11px] text-text-muted">
            Zero history writes · Safe offline showcase
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeReplay ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleClear}
            >
              Reset Demo
            </Button>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Play className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />}
            onClick={handleReplay}
            disabled={isPlaying}
          >
            {isPlaying ? "Replaying AG-01–AG-12..." : "Replay Demo Scenario"}
          </Button>
        </div>
      </div>

      {replayError ? (
        <InlineAlert severity="medium" title="Demo Replay Unavailable">
          {replayError}
        </InlineAlert>
      ) : null}

      <div role="group" aria-label="Demo scenarios" className="flex flex-wrap gap-1.5">
        {DEMO_SCENARIO_OPTIONS.map((opt) => (
          <Chip
            key={opt.id}
            active={selectedId === opt.id}
            size="sm"
            onClick={() => setSelectedId(opt.id)}
          >
            <Sparkles className="mr-1 h-3 w-3" aria-hidden="true" />
            {opt.title}
          </Chip>
        ))}
      </div>

      {activeReplay ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-elevated p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                activeReplay.riskLevel === "critical" ||
                activeReplay.riskLevel === "high"
                  ? "danger"
                  : activeReplay.riskLevel === "unknown"
                    ? "warning"
                    : "success"
              }
              size="sm"
            >
              Risk: {activeReplay.riskLevel.toUpperCase()}
            </Badge>
            <Badge variant="cyan" size="sm">
              Confidence:{" "}
              {activeReplay.confidencePercent !== null
                ? `${Math.round(activeReplay.confidencePercent)}% (${activeReplay.confidenceBand})`
                : "Unverified"}
            </Badge>
            <Badge variant="default" size="sm">
              Simulated · Does not touch history
            </Badge>
          </div>

          <p className="text-xs leading-relaxed text-text-secondary">
            {activeReplay.summary}
          </p>

          <div
            className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3"
            aria-live="polite"
          >
            {activeReplay.agentSteps.slice(0, visibleCount).map((step) => (
              <div
                key={step.code}
                className="flex flex-col gap-0.5 rounded-lg border border-border-subtle bg-bg-surface px-2.5 py-2 text-[11px]"
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="font-semibold text-cyan-400">{step.code}</span>
                  <span className="text-text-muted uppercase">{step.status}</span>
                </div>
                <span className="font-medium text-text-primary">{step.name}</span>
                <span className="text-text-secondary">{step.summary}</span>
              </div>
            ))}
          </div>

          <InlineAlert severity="info" title="Unknowns & Limitations">
            {activeReplay.unknowns[0] ?? activeReplay.limitations[0]}
          </InlineAlert>
        </div>
      ) : null}
    </Card>
  );
}
