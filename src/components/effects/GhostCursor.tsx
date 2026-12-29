'use client';

import * as React from 'react';
import './GhostCursor.css';

export interface GhostCursorProps {
  color?: string;
  size?: number;
  trailLength?: number;
  inertia?: number;
  turbulence?: number;
  drift?: number;
  detail?: number;
  brightness?: number;
  bloomStrength?: number;
  bloomRadius?: number;
  bloomThreshold?: number;
  grainIntensity?: number;
  edgeIntensity?: number;
  clickPuff?: boolean;
  intro?: boolean;
  theme?: 'dark' | 'light';
  mixBlendMode?: React.CSSProperties['mixBlendMode'];
  fadeDelayMs?: number;
  fadeDurationMs?: number;
  maxDevicePixelRatio?: number;
  targetPixels?: number;
  zIndex?: number;
  className?: string;
  style?: React.CSSProperties;
}

interface TrailNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const MAX_TRAIL = 32;

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColor;
uniform float uSize;
uniform float uTurbulence;
uniform float uDrift;
uniform float uDetail;
uniform float uBrightness;
uniform float uBloomStrength;
uniform float uBloomRadius;
uniform float uBloomThreshold;
uniform float uGrain;
uniform float uEdgeFade;
uniform float uOpacity;
uniform float uPuff;
uniform vec2 uPuffPos;
uniform vec4 uTrail[${MAX_TRAIL}];
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p *= 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  vec2 res = max(uResolution, vec2(1.0));
  vec2 p = uv * res;

  float n1 = fbm(uv * (3.0 + uDetail * 2.5) + vec2(uTime * 0.16, -uTime * 0.11));
  float n2 = fbm(uv * (5.2 + uDetail * 3.0) + vec2(-uTime * 0.13, uTime * 0.19));
  vec2 warp = (vec2(n1, n2) - 0.5) * uTurbulence * uSize * 1.4;

  float density = 0.0;
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    vec4 node = uTrail[i];
    if (node.z <= 0.001) continue;
    float t = float(i) / float(${MAX_TRAIL});
    float r = uSize * (0.48 + t * 0.92 + uBloomRadius * 0.12);
    vec2 driftOffset = vec2(sin(uTime * 0.6 + float(i) * 0.5), uDrift * 2.2) * (t * 28.0);
    float d = length((p - node.xy - warp * (0.4 + t * 0.8) - driftOffset));
    float falloff = exp(-(d * d) / max(r * r, 1.0));
    density += falloff * node.z * (1.0 - t * 0.55);
  }

  if (uPuff > 0.001) {
    float pd = length(p - uPuffPos - warp * 0.5);
    float pr = uSize * (1.1 + (1.0 - uPuff) * 2.0);
    density += exp(-(pd * pd) / max(pr * pr, 1.0)) * uPuff * 1.45;
  }

  density *= 0.22 * uBrightness;
  float bloom = max(0.0, density - uBloomThreshold) * uBloomStrength;
  float smoke = smoothstep(0.02, 0.95, density + bloom);

  // Soft fade at hero edges to eliminate hard scroll cutoff
  float edgeMask = 1.0;
  if (uEdgeFade > 0.001) {
    float ex = smoothstep(0.0, uEdgeFade * 0.35, min(uv.x, 1.0 - uv.x));
    float ey = smoothstep(0.0, uEdgeFade * 0.55, min(uv.y, 1.0 - uv.y));
    edgeMask = ex * ey;
  }

  float grain = (hash(p + fract(uTime) * 100.0) - 0.5) * uGrain;
  float alpha = clamp((smoke + grain) * edgeMask * uOpacity, 0.0, 0.85);
  vec3 col = uColor * (0.75 + bloom * 0.85) + vec3(bloom * 0.12);
  fragColor = vec4(col * alpha, alpha);
}
`;

function parseColorToRgb01(raw: string): [number, number, number] {
  const trimmed = raw.trim();
  const rgbMatch = trimmed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgbMatch) {
    return [
      Math.min(1, Math.max(0, Number(rgbMatch[1]) / 255)),
      Math.min(1, Math.max(0, Number(rgbMatch[2]) / 255)),
      Math.min(1, Math.max(0, Number(rgbMatch[3]) / 255)),
    ];
  }
  const cleanHex = trimmed.replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(cleanHex)) {
    return [
      parseInt(cleanHex[0] + cleanHex[0], 16) / 255,
      parseInt(cleanHex[1] + cleanHex[1], 16) / 255,
      parseInt(cleanHex[2] + cleanHex[2], 16) / 255,
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(cleanHex)) {
    return [
      parseInt(cleanHex.slice(0, 2), 16) / 255,
      parseInt(cleanHex.slice(2, 4), 16) / 255,
      parseInt(cleanHex.slice(4, 6), 16) / 255,
    ];
  }
  return [0.13, 0.83, 0.93];
}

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

export function GhostCursor({
  color,
  size = 88,
  trailLength = 55,
  inertia = 0.55,
  turbulence = 0.45,
  drift = 0.25,
  detail = 0.9,
  brightness = 0.95,
  bloomStrength = 0.55,
  bloomRadius = 1.1,
  bloomThreshold = 0.03,
  grainIntensity = 0.04,
  edgeIntensity = 0.35,
  clickPuff = true,
  intro = true,
  theme = 'dark',
  mixBlendMode = 'screen',
  fadeDelayMs = 1200,
  fadeDurationMs = 900,
  maxDevicePixelRatio = 2,
  targetPixels,
  zIndex = 1,
  className = '',
  style,
}: GhostCursorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    // Resolve color token safely without hardcoded hex literals
    const resolveColor = (): [number, number, number] => {
      if (color) return parseColorToRgb01(color);
      const rootStyle = getComputedStyle(document.documentElement);
      const accentCyan = rootStyle.getPropertyValue('--accent-cyan');
      const cyan400 = rootStyle.getPropertyValue('--cyan-400');
      return parseColorToRgb01(accentCyan || cyan400);
    };

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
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

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) {
      if (vbo) gl.deleteBuffer(vbo);
      if (vao) gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const uniforms = {
      res: gl.getUniformLocation(program, 'uResolution'),
      time: gl.getUniformLocation(program, 'uTime'),
      color: gl.getUniformLocation(program, 'uColor'),
      size: gl.getUniformLocation(program, 'uSize'),
      turbulence: gl.getUniformLocation(program, 'uTurbulence'),
      drift: gl.getUniformLocation(program, 'uDrift'),
      detail: gl.getUniformLocation(program, 'uDetail'),
      brightness: gl.getUniformLocation(program, 'uBrightness'),
      bloomStrength: gl.getUniformLocation(program, 'uBloomStrength'),
      bloomRadius: gl.getUniformLocation(program, 'uBloomRadius'),
      bloomThreshold: gl.getUniformLocation(program, 'uBloomThreshold'),
      grain: gl.getUniformLocation(program, 'uGrain'),
      edgeFade: gl.getUniformLocation(program, 'uEdgeFade'),
      opacity: gl.getUniformLocation(program, 'uOpacity'),
      puff: gl.getUniformLocation(program, 'uPuff'),
      puffPos: gl.getUniformLocation(program, 'uPuffPos'),
      trail: gl.getUniformLocation(program, 'uTrail'),
    };

    const rgb = resolveColor();
    const trail: TrailNode[] = Array.from({ length: MAX_TRAIL }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
    }));
    const trailFlat = new Float32Array(MAX_TRAIL * 4);

    let rafId = 0;
    let inView = true;
    let lastMoveTs = intro ? performance.now() : 0;
    let targetX = 0;
    let targetY = 0;
    let headX = 0;
    let headY = 0;
    let puff = intro ? 0.75 : 0;
    let puffX = 0;
    let puffY = 0;
    const startTs = performance.now();
    const decayRate = Math.max(0.86, Math.min(0.985, 1 - 1 / Math.max(12, trailLength)));

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const rawDpr = Math.min(window.devicePixelRatio || 1, maxDevicePixelRatio);
      let w = Math.max(1, Math.round(rect.width * rawDpr));
      let h = Math.max(1, Math.round(rect.height * rawDpr));
      if (targetPixels && w * h > targetPixels) {
        const scale = Math.sqrt(targetPixels / (w * h));
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
      }
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);

      if (intro && puff > 0.5) {
        puffX = w * 0.28;
        puffY = h * 0.55;
        headX = puffX;
        headY = puffY;
        targetX = puffX;
        targetY = puffY;
      }
    };

    resize();

    const toCanvasCoords = (clientX: number, clientY: number): [number, number] | null => {
      const rect = container.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const nx = (clientX - rect.left) / Math.max(1, rect.width);
      const ny = 1 - (clientY - rect.top) / Math.max(1, rect.height);
      return [nx * canvas.width, ny * canvas.height];
    };

    const handlePointerMove = (event: PointerEvent) => {
      const coords = toCanvasCoords(event.clientX, event.clientY);
      if (!coords) return;
      targetX = coords[0];
      targetY = coords[1];
      if (lastMoveTs === 0) {
        headX = targetX;
        headY = targetY;
      }
      lastMoveTs = performance.now();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!clickPuff) return;
      const coords = toCanvasCoords(event.clientX, event.clientY);
      if (!coords) return;
      puffX = coords[0];
      puffY = coords[1];
      puff = 1;
      lastMoveTs = performance.now();
    };

    const render = (now: number) => {
      if (!inView) {
        rafId = 0;
        return;
      }

      const elapsedSinceMove = lastMoveTs > 0 ? now - lastMoveTs : Infinity;
      const opacity =
        elapsedSinceMove <= fadeDelayMs
          ? 1
          : Math.max(0, 1 - (elapsedSinceMove - fadeDelayMs) / Math.max(1, fadeDurationMs));

      const follow = Math.max(0.05, Math.min(0.45, 1 - inertia * 0.72));
      headX += (targetX - headX) * follow;
      headY += (targetY - headY) * follow;

      for (let i = MAX_TRAIL - 1; i > 0; i--) {
        trail[i].x = trail[i - 1].x;
        trail[i].y = trail[i - 1].y;
        trail[i].life = trail[i - 1].life * decayRate;
      }

      const speed = Math.hypot(targetX - headX, targetY - headY);
      trail[0].x = headX;
      trail[0].y = headY;
      trail[0].life = lastMoveTs > 0 ? Math.min(1, 0.35 + speed * 0.012) : 0;

      for (let i = 0; i < MAX_TRAIL; i++) {
        trailFlat[i * 4] = trail[i].x;
        trailFlat[i * 4 + 1] = trail[i].y;
        trailFlat[i * 4 + 2] = trail[i].life;
        trailFlat[i * 4 + 3] = 0;
      }

      puff *= 0.94;
      if (puff < 0.002) puff = 0;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, (now - startTs) * 0.001);
      gl.uniform3f(uniforms.color, rgb[0], rgb[1], rgb[2]);
      gl.uniform1f(uniforms.size, size * (canvas.width / Math.max(1, container.clientWidth)));
      gl.uniform1f(uniforms.turbulence, turbulence);
      gl.uniform1f(uniforms.drift, drift);
      gl.uniform1f(uniforms.detail, detail);
      gl.uniform1f(uniforms.brightness, theme === 'light' ? brightness * 0.75 : brightness);
      gl.uniform1f(uniforms.bloomStrength, bloomStrength);
      gl.uniform1f(uniforms.bloomRadius, bloomRadius);
      gl.uniform1f(uniforms.bloomThreshold, bloomThreshold);
      gl.uniform1f(uniforms.grain, grainIntensity);
      gl.uniform1f(uniforms.edgeFade, edgeIntensity);
      gl.uniform1f(uniforms.opacity, opacity);
      gl.uniform1f(uniforms.puff, puff);
      gl.uniform2f(uniforms.puffPos, puffX, puffY);
      gl.uniform4fv(uniforms.trail, trailFlat);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);

      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && inView) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const resizeObs =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => resize())
        : null;
    resizeObs?.observe(container);

    const viewObs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (inView) {
                startLoop();
              } else if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0 }
          )
        : null;
    viewObs?.observe(container);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      viewObs?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [
    color,
    size,
    trailLength,
    inertia,
    turbulence,
    drift,
    detail,
    brightness,
    bloomStrength,
    bloomRadius,
    bloomThreshold,
    grainIntensity,
    edgeIntensity,
    clickPuff,
    intro,
    theme,
    fadeDelayMs,
    fadeDurationMs,
    maxDevicePixelRatio,
    targetPixels,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`ghost-cursor ${className}`.trim()}
      style={{ zIndex, mixBlendMode, ...style }}
    >
      <canvas ref={canvasRef} className="ghost-cursor__canvas" />
    </div>
  );
}

export default GhostCursor;
