"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import "./TechText.css";

export interface TechTextProps {
  text: string;
  fontSize?: number;
  colorToken?: string;
  accentToken?: string;
  reveal?: "letter" | "line";
  dashLength?: number;
  dashGap?: number;
  specks?: number;
  intro?: "none" | "sweep";
  clickKick?: boolean;
  guides?: boolean;
  className?: string;
}

interface Speck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

function resolveCssColor(el: HTMLElement, tokenOrColor: string): string {
  const probe = document.createElement("span");
  probe.style.color = tokenOrColor;
  probe.style.display = "none";
  el.appendChild(probe);
  const resolved = getComputedStyle(probe).color || getComputedStyle(el).color;
  el.removeChild(probe);
  return resolved;
}

export function TechText({
  text,
  fontSize = 52,
  colorToken = "var(--text-primary)",
  accentToken = "var(--cyan-400)",
  reveal = "letter",
  dashLength = 4,
  dashGap = 2,
  specks = 12,
  intro = "none",
  clickKick = true,
  guides = false,
  className,
}: TechTextProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = Math.max(240, container.clientWidth);
    let height = Math.max(44, container.clientHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isVisible = true;
    let rafId = 0;

    // Spring physics for interactive pointer drag & clickKick
    let springX = 0;
    let springY = 0;
    let velX = 0;
    let velY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let pointerX = -999;
    let hoverProgress = 0;
    let sweepProgress = intro === "sweep" && !reducedMotion ? 0 : 1;

    const speckList: Speck[] = Array.from({ length: Math.max(0, specks) }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0015,
      vy: (Math.random() - 0.5) * 0.0015,
      size: 1 + Math.random() * 1.4,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const resize = () => {
      width = Math.max(200, container.clientWidth);
      height = Math.max(40, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    resize();

    const resizeObs =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => resize())
        : null;
    resizeObs?.observe(container);

    const interObs =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
          )
        : null;
    interObs?.observe(container);

    const mainColor = resolveCssColor(container, colorToken);
    const accentColor = resolveCssColor(container, accentToken);
    const fontFamily = getComputedStyle(container).fontFamily || "sans-serif";

    const drawFrame = () => {
      if (isVisible) {
        if (!reducedMotion) {
          // Spring return
          const k = 0.14;
          const damp = 0.78;
          velX = (velX + -springX * k) * damp;
          velY = (velY + -springY * k) * damp;
          springX += velX;
          springY += velY;
          if (sweepProgress < 1) {
            sweepProgress = Math.min(1, sweepProgress + 0.04);
          }
          const targetHover = pointerX >= 0 ? 1 : 0;
          hoverProgress += (targetHover - hoverProgress) * 0.14;
        }

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        // Fit font size cleanly inside container width & height
        let computedSize = Math.min(fontSize, Math.floor(height * 0.82));
        ctx.font = `700 ${computedSize}px ${fontFamily}`;
        let measured = ctx.measureText(text).width;
        if (measured > width - 8 && measured > 0) {
          computedSize = Math.max(
            18,
            Math.floor(computedSize * ((width - 8) / measured))
          );
          ctx.font = `700 ${computedSize}px ${fontFamily}`;
          measured = ctx.measureText(text).width;
        }

        const baseX = 2 + springX;
        const baseY = height * 0.78 + springY;

        if (guides) {
          ctx.save();
          ctx.strokeStyle = accentColor;
          ctx.globalAlpha = 0.18;
          ctx.lineWidth = 1;
          ctx.strokeRect(0.5, 0.5, width - 1, height - 1);
          ctx.restore();
        }

        // Solid crisp text
        ctx.save();
        ctx.fillStyle = mainColor;
        ctx.globalAlpha = sweepProgress;
        ctx.fillText(text, baseX, baseY);
        ctx.restore();

        // Technical dashed outline highlight on hover / letter reveal
        if ((hoverProgress > 0.03 || intro === "sweep") && !reducedMotion) {
          ctx.save();
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 1.1;
          ctx.setLineDash([dashLength, dashGap]);
          ctx.lineDashOffset = -performance.now() * 0.02;

          if (reveal === "letter" && pointerX >= 0) {
            let cursorX = baseX;
            for (let i = 0; i < text.length; i++) {
              const ch = text[i];
              const cw = ctx.measureText(ch).width;
              const dist = Math.abs(pointerX - (cursorX + cw * 0.5));
              const localAlpha = Math.max(0, 1 - dist / 95) * hoverProgress;
              if (localAlpha > 0.04) {
                ctx.globalAlpha = localAlpha * 0.9;
                ctx.strokeText(ch, cursorX, baseY);
              }
              cursorX += cw;
            }
          } else {
            ctx.globalAlpha = hoverProgress * 0.65;
            ctx.strokeText(text, baseX, baseY);
          }
          ctx.restore();
        }

        // Subtle floating cyber specks bounded to text width
        if (!reducedMotion && speckList.length > 0) {
          ctx.save();
          ctx.fillStyle = accentColor;
          for (const sp of speckList) {
            sp.x = (sp.x + sp.vx + 1) % 1;
            sp.y = (sp.y + sp.vy + 1) % 1;
            ctx.globalAlpha = sp.alpha * (0.35 + hoverProgress * 0.45);
            ctx.fillRect(
              baseX + sp.x * Math.min(measured + 12, width),
              sp.y * height,
              sp.size,
              sp.size
            );
          }
          ctx.restore();
        }

        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      pointerX = e.clientX - container.getBoundingClientRect().left;
      if (clickKick && !reducedMotion) {
        velX += (Math.random() - 0.5) * 8;
        velY -= 4.5;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      if (isDragging && !reducedMotion) {
        springX = Math.max(-14, Math.min(14, (e.clientX - dragStartX) * 0.25));
        springY = Math.max(-10, Math.min(10, (e.clientY - dragStartY) * 0.25));
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointerX = -999;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      interObs?.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [
    accentToken,
    clickKick,
    colorToken,
    dashGap,
    dashLength,
    fontSize,
    guides,
    intro,
    reveal,
    specks,
    text,
  ]);

  return (
    <div ref={containerRef} className={cn("tech-text", className)}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={text}
        className="tech-text__canvas"
      />
    </div>
  );
}
