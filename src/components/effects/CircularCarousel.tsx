"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import "./CircularCarousel.css";

export interface CircularCarouselItem {
  id: string;
  src?: string;
  alt?: string;
  badge?: string;
  title: string;
  description?: string;
  metricLabel?: string;
  metricValue?: string;
  icon?: React.ReactNode;
  href?: string;
  moduleId?: string;
  renderCard?: () => React.ReactNode;
}

export interface CircularCarouselProps {
  items: CircularCarouselItem[];
  preset?: "cylinder";
  intro?: "rise" | "none";
  cardWidth?: number;
  aspectRatio?: number;
  gap?: number;
  captions?: boolean;
  focusOnClick?: boolean;
  onItemClick?: (item: CircularCarouselItem, index: number) => void;
  className?: string;
}

const CAPTION_SPACE = 52;

export function CircularCarousel({
  items,
  preset = "cylinder",
  intro = "rise",
  cardWidth = 430,
  aspectRatio = 1.3,
  gap = 22,
  captions = true,
  focusOnClick = true,
  onItemClick,
  className,
}: CircularCarouselProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = React.useState(1120);
  const [angleDeg, setAngleDeg] = React.useState(0);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const dragStartX = React.useRef(0);
  const dragStartAngle = React.useRef(0);
  const didDrag = React.useRef(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const measure = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };
    measure();

    const resizeObs =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => measure())
        : null;
    resizeObs?.observe(el);

    const interObs =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              setIsVisible(entries[0]?.isIntersecting ?? true);
            },
            { threshold: 0.05 }
          )
        : null;
    interObs?.observe(el);

    return () => {
      resizeObs?.disconnect();
      interObs?.disconnect();
    };
  }, []);

  const count = items.length;
  const stepDeg = count > 0 ? 360 / count : 0;

  // Wide 3-card fit math (1 centered hero card + 2 flanking cards stretching toward container edges)
  const effectiveCardWidth = React.useMemo(() => {
    if (containerWidth >= 960) {
      return Math.min(cardWidth, Math.max(340, Math.round(containerWidth * 0.365)));
    }
    return Math.min(cardWidth, Math.max(260, Math.round(containerWidth * 0.48)));
  }, [cardWidth, containerWidth]);

  const cardHeight = Math.round(effectiveCardWidth / Math.max(0.4, aspectRatio));

  const radius = React.useMemo(() => {
    if (count <= 2) return effectiveCardWidth;
    const minArcRadius = Math.round(
      (count * (effectiveCardWidth + gap)) / (2 * Math.PI)
    );
    const wideFitRadius = Math.round(containerWidth * 0.48);
    return Math.max(effectiveCardWidth * 1.4, minArcRadius, wideFitRadius);
  }, [containerWidth, count, effectiveCardWidth, gap]);

  const focusIndex = React.useCallback(
    (idx: number) => {
      if (count === 0) return;
      const wrapped = ((idx % count) + count) % count;
      setActiveIndex(wrapped);
      setAngleDeg(-wrapped * stepDeg);
    },
    [count, stepDeg]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusIndex(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusIndex(activeIndex - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusIndex(count - 1);
    }
  };

  if (count === 0) return null;

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="SACHET defense modules"
      onKeyDown={handleKeyDown}
      data-preset={preset}
      className={cn("circular-carousel focus-ring w-full rounded-2xl", className)}
    >
      <div
        className="circular-carousel__viewport"
        style={{ height: cardHeight + (captions ? CAPTION_SPACE : 16) }}
        onPointerDown={(e) => {
          setIsDragging(true);
          didDrag.current = false;
          dragStartX.current = e.clientX;
          dragStartAngle.current = angleDeg;
        }}
        onPointerMove={(e) => {
          if (!isDragging || !isVisible) return;
          const dx = e.clientX - dragStartX.current;
          if (Math.abs(dx) > 5) didDrag.current = true;
          setAngleDeg(dragStartAngle.current + dx * 0.28);
        }}
        onPointerUp={() => {
          if (!isDragging) return;
          setIsDragging(false);
          if (didDrag.current && stepDeg > 0) {
            const nearest = Math.round(-angleDeg / stepDeg);
            focusIndex(nearest);
          }
        }}
        onPointerCancel={() => setIsDragging(false)}
      >
        <div
          className={cn(
            "circular-carousel__ring",
            isDragging && "circular-carousel__ring--dragging"
          )}
          style={{
            width: effectiveCardWidth,
            height: cardHeight,
            transform: `translateZ(-${radius}px) rotateY(${angleDeg}deg)`,
          }}
        >
          {items.map((item, index) => {
            const itemAngle = index * stepDeg;
            const relAngle = (((itemAngle + angleDeg) % 360) + 540) % 360 - 180;
            const absAngle = Math.abs(relAngle);
            // Strictly lock to 3 visible cards (center 0° + 2 flanking ±45°) with gentle dim
            const depthOpacity =
              absAngle <= 25 ? 1 : absAngle <= 60 ? 0.88 : 0;

            return (
              <div
                key={item.id}
                role="group"
                aria-label={`${item.title} (${index + 1} of ${count})`}
                onClick={() => {
                  if (didDrag.current || depthOpacity === 0) return;
                  if (focusOnClick) focusIndex(index);
                  onItemClick?.(item, index);
                }}
                className={cn(
                  "circular-carousel__card",
                  intro === "rise" && !reducedMotion && "circular-carousel__card--rise"
                )}
                style={{
                  width: effectiveCardWidth,
                  height: cardHeight,
                  transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                  opacity: depthOpacity,
                  pointerEvents: depthOpacity === 0 ? "none" : "auto",
                  zIndex: Math.round(180 - absAngle),
                  animationDelay: `${index * 45}ms`,
                }}
              >
                {item.renderCard ? (
                  item.renderCard()
                ) : item.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.src}
                    alt={item.alt ?? item.title}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="module-card flex h-full flex-col rounded-xl p-5">
                    <div className="flex items-center justify-between gap-2">
                      {item.icon}
                      {item.badge ? (
                        <span className="font-mono text-[11px] text-cyan-300">
                          {item.badge}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-text-primary">
                      {item.title}
                    </h3>
                    {item.description ? (
                      <p className="mt-2 flex-1 text-xs text-text-secondary">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                )}

                {captions ? (
                  <div className="circular-carousel__caption">{item.title}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="circular-carousel__controls">
        <button
          type="button"
          onClick={() => focusIndex(activeIndex - 1)}
          aria-label="Previous module"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-secondary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="text-center font-mono text-xs text-text-muted tabular-nums">
          {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {items[activeIndex]?.title}
        </span>
        <button
          type="button"
          onClick={() => focusIndex(activeIndex + 1)}
          aria-label="Next module"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-text-secondary transition-colors hover:border-border-cyan hover:text-cyan-300 focus-ring cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
