"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import "./Galaxy.css";

export interface GalaxyProps {
  transparent?: boolean;
  mouseRepulsion?: boolean;
  clickWarp?: boolean;
  density?: number;
  glowIntensity?: number;
  flareIntensity?: number;
  starSize?: number;
  twinkleIntensity?: number;
  speed?: number;
  starSpeed?: number;
  hueShift?: number;
  opacity?: number;
  repulsionStrength?: number;
  className?: string;
}

const VERTEX_SHADER_SRC = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uRepulsion;
uniform float uWarp;
uniform float uDensity;
uniform float uSpeed;
uniform float uGlow;
uniform float uFlare;
uniform float uStarSize;
uniform float uTwinkle;
uniform float uHueShift;
uniform float uTransparent;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 starLayer(vec2 uv, float scale, float t) {
  vec2 gv = fract(uv * scale) - 0.5;
  vec2 id = floor(uv * scale);
  vec3 col = vec3(0.0);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offs = vec2(float(x), float(y));
      float n = hash21(id + offs);
      if (n < 1.0 - clamp(uDensity * 0.25, 0.05, 0.45)) continue;

      vec2 pos = offs + vec2(n, fract(n * 34.12)) - 0.5;
      float d = length(gv - pos);
      float size = mix(0.015, 0.045, fract(n * 17.3)) * max(0.25, uStarSize);
      float twinkle = (1.0 - uTwinkle) + uTwinkle * sin(t * 2.2 + n * 6.2831);
      float core = smoothstep(size, 0.0, d);
      float glow = exp(-d * (14.0 / max(0.3, uStarSize))) * uGlow;
      float flare = max(0.0, 1.0 - abs(gv.x - pos.x) * 40.0) * max(0.0, 1.0 - abs(gv.y - pos.y) * 8.0) * 0.25 * uFlare;
      float m = (core + glow + flare) * twinkle;

      float huePhase = (uHueShift / 360.0) + fract(n * 91.7) * 0.18;
      vec3 tint = 0.55 + 0.45 * cos(6.28318 * (huePhase + vec3(0.0, 0.33, 0.67)));
      col += m * tint;
    }
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / max(1.0, min(uResolution.x, uResolution.y));

  if (uRepulsion > 0.0 && uMouse.x >= 0.0) {
    vec2 m = (uMouse - 0.5 * uResolution.xy) / max(1.0, min(uResolution.x, uResolution.y));
    vec2 diff = uv - m;
    float dist = length(diff);
    float push = smoothstep(0.42, 0.0, dist) * 0.06 * uRepulsion;
    uv += normalize(diff + 0.0001) * push;
  }

  float t = uTime * uSpeed;
  if (uWarp > 0.0) {
    uv *= 1.0 - min(0.18, uWarp * 0.08);
  }

  vec3 col = vec3(0.0);
  col += starLayer(uv + vec2(t * 0.015, t * 0.008), 5.5, t) * 0.85;
  col += starLayer(uv + vec2(-t * 0.01, t * 0.012), 9.0, t * 1.2) * 0.55;

  float alpha = clamp(max(col.r, max(col.g, col.b)) * 1.25, 0.0, 1.0);
  if (uTransparent > 0.5) {
    fragColor = vec4(col, alpha);
  } else {
    fragColor = vec4(col + vec3(0.02, 0.035, 0.08), 1.0);
  }
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function Galaxy({
  transparent = true,
  mouseRepulsion = true,
  clickWarp = true,
  density = 0.55,
  glowIntensity = 0.28,
  flareIntensity = 0.9,
  starSize = 0.55,
  twinkleIntensity = 0.18,
  speed = 0.55,
  starSpeed = 0.25,
  hueShift = 185,
  opacity = 0.85,
  repulsionStrength = 1.0,
  className,
}: GalaxyProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: transparent,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosLoc = gl.getAttribLocation(program, "aPosition");
    const uResLoc = gl.getUniformLocation(program, "uResolution");
    const uTimeLoc = gl.getUniformLocation(program, "uTime");
    const uMouseLoc = gl.getUniformLocation(program, "uMouse");
    const uRepLoc = gl.getUniformLocation(program, "uRepulsion");
    const uWarpLoc = gl.getUniformLocation(program, "uWarp");
    const uDensityLoc = gl.getUniformLocation(program, "uDensity");
    const uSpeedLoc = gl.getUniformLocation(program, "uSpeed");
    const uGlowLoc = gl.getUniformLocation(program, "uGlow");
    const uFlareLoc = gl.getUniformLocation(program, "uFlare");
    const uStarSizeLoc = gl.getUniformLocation(program, "uStarSize");
    const uTwinkleLoc = gl.getUniformLocation(program, "uTwinkle");
    const uHueShiftLoc = gl.getUniformLocation(program, "uHueShift");
    const uTransLoc = gl.getUniformLocation(program, "uTransparent");

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isVisible = true;
    let rafId = 0;
    let mouseX = -1;
    let mouseY = -1;
    let warpDecay = 0;
    const startTime = performance.now();

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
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
            { threshold: 0.01 }
          )
        : null;
    interObs?.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseRepulsion || reducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        mouseX = (e.clientX - rect.left) * dpr;
        mouseY = (rect.height - (e.clientY - rect.top)) * dpr;
      } else {
        mouseX = -1;
        mouseY = -1;
      }
    };

    const onPointerDown = () => {
      if (clickWarp && !reducedMotion) {
        warpDecay = 1.0;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    const effectiveSpeed = reducedMotion ? 0 : (starSpeed ?? speed);

    const render = () => {
      if (isVisible) {
        if (warpDecay > 0.005) {
          warpDecay *= 0.92;
        } else {
          warpDecay = 0;
        }

        const elapsed = (performance.now() - startTime) * 0.001;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(aPosLoc);
        gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(uResLoc, canvas.width, canvas.height);
        gl.uniform1f(uTimeLoc, elapsed);
        gl.uniform2f(uMouseLoc, mouseX, mouseY);
        gl.uniform1f(uRepLoc, mouseRepulsion ? repulsionStrength : 0.0);
        gl.uniform1f(uWarpLoc, warpDecay);
        gl.uniform1f(uDensityLoc, density);
        gl.uniform1f(uSpeedLoc, effectiveSpeed);
        gl.uniform1f(uGlowLoc, glowIntensity);
        gl.uniform1f(uFlareLoc, flareIntensity);
        gl.uniform1f(uStarSizeLoc, starSize);
        gl.uniform1f(uTwinkleLoc, twinkleIntensity);
        gl.uniform1f(uHueShiftLoc, hueShift);
        gl.uniform1f(uTransLoc, transparent ? 1.0 : 0.0);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      interObs?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [
    clickWarp,
    density,
    flareIntensity,
    glowIntensity,
    hueShift,
    mouseRepulsion,
    repulsionStrength,
    speed,
    starSize,
    starSpeed,
    transparent,
    twinkleIntensity,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ opacity }}
      className={cn(
        "galaxy-bg",
        transparent && "galaxy-bg--transparent",
        className
      )}
    >
      <canvas ref={canvasRef} className="galaxy-bg__canvas" />
    </div>
  );
}
