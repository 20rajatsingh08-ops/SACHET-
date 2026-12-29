"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui";
import "./GooeyNav.css";

export interface GooeyNavItem {
  label: string;
  href: string;
  badge?: string;
  icon?: React.ReactNode;
}

export interface GooeyNavProps {
  items: GooeyNavItem[];
  activeIndex?: number;
  initialActiveIndex?: number;
  onChange?: (index: number, item: GooeyNavItem) => void;
  frame?: boolean;
  colorToken?: string;
  borderToken?: string;
  color?: string;
  activeTextColor?: string;
  className?: string;
}

const CANVAS_MARGIN = 72;

const VERT_SRC = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uResolution;
uniform float uDpr;
uniform vec4 uPillA; // x, y, halfW, halfH (in CSS px)
uniform vec4 uPillB; // trailing droplet x, y, halfW, halfH
uniform vec4 uFillColor;
uniform vec4 uRimColor;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 fragCss = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / max(1.0, uDpr);

  float dA = sdRoundBox(fragCss - uPillA.xy, uPillA.zw, uPillA.w);
  float dB = sdRoundBox(fragCss - uPillB.xy, uPillB.zw, uPillB.w);
  float d = smin(dA, dB, 14.0);

  float fillAlpha = 1.0 - smoothstep(-0.75, 0.75, d);
  float rim = exp(-abs(d) * 0.55) * 0.78;

  vec3 col = mix(uFillColor.rgb, uRimColor.rgb, clamp(rim, 0.0, 1.0));
  float baseAlpha = max(0.35, uFillColor.a);
  float alpha = clamp(fillAlpha * baseAlpha * 0.65 + rim * fillAlpha * 0.45, 0.0, 0.85);
  fragColor = vec4(col * alpha, alpha);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  src: string
): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function clamp01(val: number, fallback: number): number {
  return Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : fallback;
}

function parseColorToken(
  el: HTMLElement,
  token: string
): [number, number, number, number] {
  const trimmed = token.trim();
  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    const full =
      hex.length === 3 || hex.length === 4
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex;
    if (full.length === 6 || full.length === 8) {
      const r = parseInt(full.slice(0, 2), 16) / 255;
      const g = parseInt(full.slice(2, 4), 16) / 255;
      const b = parseInt(full.slice(4, 6), 16) / 255;
      const a = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1;
      return [
        clamp01(r, 0.13),
        clamp01(g, 0.83),
        clamp01(b, 0.93),
        clamp01(a, 1),
      ];
    }
  }

  const probe = document.createElement("span");
  probe.style.color = trimmed;
  probe.style.display = "none";
  el.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  el.removeChild(probe);

  const match = computed.match(
    /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i
  );
  if (!match) return [0.13, 0.83, 0.93, 0.9];
  return [
    clamp01(Number(match[1]) / 255, 0.13),
    clamp01(Number(match[2]) / 255, 0.83),
    clamp01(Number(match[3]) / 255, 0.93),
    match[4] !== undefined ? clamp01(Number(match[4]), 1) : 1,
  ];
}

export function GooeyNav({
  items,
  activeIndex: controlledIndex,
  initialActiveIndex = 0,
  onChange,
  frame = false,
  colorToken = "var(--surface-2)",
  borderToken = "var(--cyan-400)",
  color = "var(--text-secondary)",
  activeTextColor = "var(--text-primary)",
  className,
}: GooeyNavProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const itemRefs = React.useRef<(HTMLAnchorElement | null)[]>([]);

  const [uncontrolledIndex, setUncontrolledIndex] =
    React.useState(initialActiveIndex);
  const [webglReady, setWebglReady] = React.useState(true);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const activeIdx =
    controlledIndex !== undefined ? controlledIndex : uncontrolledIndex;
  const activeIdxRef = React.useRef(activeIdx);

  const targetBoxRef = React.useRef({ x: 0, y: 0, hw: 40, hh: 16 });
  const pillARef = React.useRef({ x: 0, y: 0, hw: 40, hh: 16 });
  const pillBRef = React.useRef({ x: 0, y: 0, hw: 34, hh: 14 });
  const hasInitBoxRef = React.useRef(false);

  const syncTargetBox = React.useCallback((idx: number, immediate = false) => {
    const root = rootRef.current;
    const el = itemRefs.current[idx];
    if (!root || !el) return;

    const rootRect = root.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    if (elRect.width <= 0 || elRect.height <= 0) return;

    const cx = elRect.left - rootRect.left + elRect.width / 2 + CANVAS_MARGIN;
    const cy = elRect.top - rootRect.top + elRect.height / 2 + CANVAS_MARGIN;
    const hw = Math.max(18, elRect.width / 2);
    const hh = Math.max(12, elRect.height / 2);

    targetBoxRef.current = { x: cx, y: cy, hw, hh };
    if (immediate || !hasInitBoxRef.current) {
      pillARef.current = { x: cx, y: cy, hw, hh };
      pillBRef.current = { x: cx, y: cy, hw: hw * 0.85, hh: hh * 0.88 };
      hasInitBoxRef.current = true;
    }
  }, []);

  React.useEffect(() => {
    syncTargetBox(activeIdx);
  }, [activeIdx, items.length, syncTargetBox]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || reducedMotion) {
      if (reducedMotion) setWebglReady(false);
      return;
    }

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!gl) {
      setWebglReady(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setWebglReady(false);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglReady(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglReady(false);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "aPos");
    const uRes = gl.getUniformLocation(prog, "uResolution");
    const uDpr = gl.getUniformLocation(prog, "uDpr");
    const uPillA = gl.getUniformLocation(prog, "uPillA");
    const uPillB = gl.getUniformLocation(prog, "uPillB");
    const uFill = gl.getUniformLocation(prog, "uFillColor");
    const uRim = gl.getUniformLocation(prog, "uRimColor");

    const fillRgba = parseColorToken(root, colorToken);
    const rimRgba = parseColorToken(root, borderToken);

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const measure = () => {
      const w = Math.max(1, root.clientWidth + CANVAS_MARGIN * 2);
      const h = Math.max(1, root.clientHeight + CANVAS_MARGIN * 2);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.style.left = `-${CANVAS_MARGIN}px`;
      canvas.style.top = `-${CANVAS_MARGIN}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
      syncTargetBox(activeIdxRef.current, true);
    };

    measure();

    const obs =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => measure())
        : null;
    obs?.observe(root);

    window.addEventListener("resize", measure, { passive: true });
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => measure());
    }

    const render = () => {
      const t = targetBoxRef.current;
      const a = pillARef.current;
      const b = pillBRef.current;

      a.x += (t.x - a.x) * 0.22;
      a.y += (t.y - a.y) * 0.22;
      a.hw += (t.hw - a.hw) * 0.22;
      a.hh += (t.hh - a.hh) * 0.22;

      b.x += (t.x - b.x) * 0.11;
      b.y += (t.y - b.y) * 0.11;
      b.hw += (t.hw * 0.85 - b.hw) * 0.14;
      b.hh += (t.hh * 0.88 - b.hh) * 0.14;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDpr, dpr);
      gl.uniform4f(uPillA, a.x, a.y, a.hw, a.hh);
      gl.uniform4f(uPillB, b.x, b.y, b.hw, b.hh);
      gl.uniform4f(uFill, fillRgba[0], fillRgba[1], fillRgba[2], fillRgba[3]);
      gl.uniform4f(uRim, rimRgba[0], rimRgba[1], rimRgba[2], rimRgba[3]);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      obs?.disconnect();
      window.removeEventListener("resize", measure);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [borderToken, colorToken, reducedMotion, syncTargetBox]);

  React.useEffect(() => {
    activeIdxRef.current = activeIdx;
    syncTargetBox(activeIdx, false);
  }, [activeIdx, syncTargetBox]);

  const useFallbackPill = !webglReady || reducedMotion;

  return (
    <div
      ref={rootRef}
      className={cn("gooey-nav", frame && "gooey-nav--framed", className)}
    >
      {!useFallbackPill ? (
        <canvas ref={canvasRef} className="gooey-nav__canvas" aria-hidden="true" />
      ) : null}

      <ul className="gooey-nav__list">
        {items.map((item, idx) => {
          const isActive = idx === activeIdx;
          return (
            <li key={`${item.href}-${item.label}`}>
              <Link
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.href}
                prefetch={true}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                  ) {
                    return;
                  }
                  if (controlledIndex === undefined) {
                    setUncontrolledIndex(idx);
                  }
                  if (onChange) {
                    event.preventDefault();
                    onChange(idx, item);
                  }
                }}
                style={{
                  color: isActive ? activeTextColor : color,
                }}
                className={cn(
                  "gooey-nav__link focus-ring",
                  isActive && "gooey-nav__link--active",
                  isActive && useFallbackPill && "gooey-nav__link--fallback-active"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge ? (
                  <Badge variant="cyan" size="sm" dot pulse>
                    {item.badge}
                  </Badge>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
