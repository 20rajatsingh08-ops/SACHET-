'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import './Folder.css';

export type FolderMode = 'flap' | 'book';
export type FolderVariant = 'solid' | 'glass' | 'matte';
export type FolderLayout = 'spread' | 'stack' | 'row';
export type FolderTheme = 'dark' | 'light' | 'auto' | 'cyan';

export interface FolderItemData {
  id?: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  meta?: string;
  href?: string;
  image?: string;
  alt?: string;
  content?: React.ReactNode;
}

export type FolderItem = FolderItemData | React.ReactNode;

export interface FolderProps {
  items?: FolderItem[];
  children?: React.ReactNode;
  mode?: FolderMode;
  variant?: FolderVariant;
  layout?: FolderLayout;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onItemClick?: (
    item: FolderItemData,
    index: number,
    event: React.MouseEvent | React.KeyboardEvent
  ) => void;
  zoomOnClick?: boolean;
  draggable?: boolean;
  theme?: FolderTheme;
  color?: string;
  size?: number;
  label?: string;
  sublabel?: string;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

interface GlassOptions {
  getTintColor: () => [number, number, number];
  reducedMotion: boolean;
  onFallback: () => void;
}

interface GlassController {
  setMouse: (nx: number, ny: number) => void;
  setOpen: (isOpen: boolean) => void;
  resize: () => void;
  destroy: () => void;
}

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform float uOpen;
uniform vec3 uTint;
out vec4 fragColor;

void main() {
  vec2 uv = vUv;
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (uv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * aspect;

  float distToPointer = length(p - m);
  float specular = exp(-distToPointer * 4.5) * 0.34;

  float diag = smoothstep(0.55, 0.0, abs((uv.x * 0.85 + uv.y * 0.65) - (0.68 + sin(uTime * 0.45) * 0.06)));
  float edgeRim = smoothstep(0.46, 0.5, max(abs(uv.x - 0.5), abs(uv.y - 0.5)));
  float openSheen = mix(0.08, 0.22, uOpen);

  vec3 color = uTint * (specular + diag * 0.14 + edgeRim * 0.32 + openSheen);
  float alpha = clamp(specular * 0.85 + diag * 0.16 + edgeRim * 0.35 + 0.06, 0.0, 0.52);
  fragColor = vec4(color, alpha);
}
`;

function parseCssColorToRgb01(raw: string): [number, number, number] {
  const trimmed = raw.trim();
  const rgbMatch = trimmed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgbMatch) {
    return [
      Math.min(1, Math.max(0, Number(rgbMatch[1]) / 255)),
      Math.min(1, Math.max(0, Number(rgbMatch[2]) / 255)),
      Math.min(1, Math.max(0, Number(rgbMatch[3]) / 255)),
    ];
  }
  const hexMatch = trimmed.match(/^([a-f0-9]{6}|[a-f0-9]{3})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
    return [
      parseInt(full.slice(0, 2), 16) / 255,
      parseInt(full.slice(2, 4), 16) / 255,
      parseInt(full.slice(4, 6), 16) / 255,
    ];
  }
  return [0.133, 0.827, 0.933];
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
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

export function createGlass(canvas: HTMLCanvasElement, options: GlassOptions): GlassController | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  if (!gl) {
    options.onFallback();
    return null;
  }

  let program: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let vbo: WebGLBuffer | null = null;
  let vs: WebGLShader | null = null;
  let fs: WebGLShader | null = null;
  let rafId = 0;
  let destroyed = false;
  let contextLost = false;
  let mouse: [number, number] = [0.5, 0.35];
  let openTarget = 0;
  let openCurrent = 0;
  const startTime = performance.now();

  const initPipeline = (): boolean => {
    vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return false;

    program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return false;
    }

    vao = gl.createVertexArray();
    vbo = gl.createBuffer();
    if (!vao || !vbo) return false;

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    return true;
  };

  const cleanupGpu = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (vbo) {
      gl.deleteBuffer(vbo);
      vbo = null;
    }
    if (vao) {
      gl.deleteVertexArray(vao);
      vao = null;
    }
    if (program) {
      gl.deleteProgram(program);
      program = null;
    }
    if (vs) {
      gl.deleteShader(vs);
      vs = null;
    }
    if (fs) {
      gl.deleteShader(fs);
      fs = null;
    }
  };

  const resize = () => {
    if (destroyed || contextLost) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
  };

  const drawFrame = (now: number) => {
    if (destroyed || contextLost || !program || !vao) return;
    openCurrent += (openTarget - openCurrent) * (options.reducedMotion ? 1 : 0.14);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(vao);

    const resLoc = gl.getUniformLocation(program, 'uResolution');
    const mouseLoc = gl.getUniformLocation(program, 'uMouse');
    const timeLoc = gl.getUniformLocation(program, 'uTime');
    const openLoc = gl.getUniformLocation(program, 'uOpen');
    const tintLoc = gl.getUniformLocation(program, 'uTint');

    const [tr, tg, tb] = options.getTintColor();
    gl.uniform2f(resLoc, canvas.width, canvas.height);
    gl.uniform2f(mouseLoc, mouse[0], mouse[1]);
    gl.uniform1f(timeLoc, options.reducedMotion ? 0 : (now - startTime) * 0.001);
    gl.uniform1f(openLoc, openCurrent);
    gl.uniform3f(tintLoc, tr, tg, tb);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);

    if (!options.reducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    options.onFallback();
  };

  const handleContextRestored = () => {
    if (destroyed) return;
    contextLost = false;
    if (initPipeline()) {
      resize();
      rafId = requestAnimationFrame(drawFrame);
    } else {
      options.onFallback();
    }
  };

  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  if (!initPipeline()) {
    cleanupGpu();
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    options.onFallback();
    return null;
  }

  resize();
  drawFrame(performance.now());

  return {
    setMouse: (nx, ny) => {
      mouse = [nx, ny];
      if (options.reducedMotion) {
        drawFrame(performance.now());
      }
    },
    setOpen: (isOpen) => {
      openTarget = isOpen ? 1 : 0;
      if (options.reducedMotion) {
        drawFrame(performance.now());
      }
    },
    resize,
    destroy: () => {
      destroyed = true;
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      cleanupGpu();
    },
  };
}

function isFolderItemData(item: FolderItem): item is FolderItemData {
  return (
    typeof item === 'object' &&
    item !== null &&
    !React.isValidElement(item) &&
    ('title' in item ||
      'subtitle' in item ||
      'badge' in item ||
      'content' in item ||
      'image' in item ||
      'id' in item)
  );
}

export function Folder({
  items,
  children,
  mode = 'flap',
  variant = 'glass',
  layout = 'spread',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onItemClick,
  zoomOnClick = false,
  draggable = false,
  theme = 'dark',
  color,
  size = 1,
  label,
  sublabel,
  ariaLabel,
  className = '',
  style,
}: FolderProps) {
  const folderId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glassRef = useRef<GlassController | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);
  const [glassFallback, setGlassFallback] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpenState = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      if (!next) {
        setZoomedIndex(null);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  const normalizedItems = useMemo<FolderItemData[]>(() => {
    if (items && items.length > 0) {
      return items.map((entry, idx) =>
        isFolderItemData(entry) ? entry : { id: `${folderId}-item-${idx}`, content: entry }
      );
    }
    const childArray = React.Children.toArray(children);
    return childArray.map((child, idx) => ({
      id: `${folderId}-child-${idx}`,
      content: child,
    }));
  }, [items, children, folderId]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (variant !== 'glass') {
      glassRef.current?.destroy();
      glassRef.current = null;
      return;
    }

    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    setGlassFallback(false);
    const controller = createGlass(canvas, {
      reducedMotion,
      onFallback: () => setGlassFallback(true),
      getTintColor: () => {
        const computed = getComputedStyle(root).getPropertyValue('--folder-accent');
        return parseCssColorToRgb01(computed);
      },
    });
    glassRef.current = controller;
    controller?.setOpen(isOpen);

    const observer = new ResizeObserver(() => {
      glassRef.current?.resize();
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      controller?.destroy();
      glassRef.current = null;
    };
  }, [variant, reducedMotion, isOpen]);

  useEffect(() => {
    glassRef.current?.setOpen(isOpen);
  }, [isOpen]);

  useEffect(() => {
    if (zoomedIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setZoomedIndex(null);
      } else if (event.key === 'ArrowRight' && normalizedItems.length > 1) {
        event.preventDefault();
        setZoomedIndex((prev) =>
          prev === null ? 0 : (prev + 1) % normalizedItems.length
        );
      } else if (event.key === 'ArrowLeft' && normalizedItems.length > 1) {
        event.preventDefault();
        setZoomedIndex((prev) =>
          prev === null
            ? normalizedItems.length - 1
            : (prev - 1 + normalizedItems.length) % normalizedItems.length
        );
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setZoomedIndex(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [zoomedIndex, normalizedItems.length]);

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0.5;
    const ny = rect.height > 0 ? 1 - (event.clientY - rect.top) / rect.height : 0.5;
    glassRef.current?.setMouse(nx, ny);

    if (draggable && dragOriginRef.current) {
      const dx = Math.max(-28, Math.min(28, event.clientX - dragOriginRef.current.x));
      const dy = Math.max(-22, Math.min(22, event.clientY - dragOriginRef.current.y));
      setDragOffset({ x: dx, y: dy });
    }
  };

  const handleStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    dragOriginRef.current = { x: event.clientX, y: event.clientY };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleStagePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (draggable && dragOriginRef.current) {
      const moved =
        Math.hypot(
          event.clientX - dragOriginRef.current.x,
          event.clientY - dragOriginRef.current.y
        ) > 6;
      dragOriginRef.current = null;
      setIsDragging(false);
      setDragOffset({ x: 0, y: 0 });
      if (moved) return;
    }
  };

  const handleToggle = () => {
    if (isDragging) return;
    setOpenState(!isOpen);
  };

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpenState(!isOpen);
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setOpenState(false);
    }
  };

  const handleItemActivate = (
    item: FolderItemData,
    index: number,
    event: React.MouseEvent | React.KeyboardEvent
  ) => {
    event.stopPropagation();
    if (isOpen) {
      setZoomedIndex((prev) => (prev === index ? null : index));
    }
    onItemClick?.(item, index, event);
  };

  const mergedStyle = {
    '--folder-scale': String(size),
    '--folder-drag-x': `${dragOffset.x}px`,
    '--folder-drag-y': `${dragOffset.y}px`,
    '--folder-tilt-x': `${(-dragOffset.y * 0.35).toFixed(2)}deg`,
    '--folder-tilt-y': `${(dragOffset.x * 0.35).toFixed(2)}deg`,
    ...(color ? { '--folder-accent': color } : {}),
    ...style,
  } as React.CSSProperties;

  const mid = (normalizedItems.length - 1) / 2;

  return (
    <div
      ref={rootRef}
      className={`sachet-folder ${className}`.trim()}
      data-mode={mode}
      data-variant={variant}
      data-layout={layout}
      data-theme={theme}
      data-open={isOpen ? 'true' : 'false'}
      data-has-focus={zoomedIndex !== null ? 'true' : 'false'}
      data-dragging={isDragging ? 'true' : 'false'}
      data-glass-fallback={glassFallback ? 'true' : 'false'}
      style={mergedStyle}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={ariaLabel || label || 'Interactive SACHET evidence folder'}
        className="sachet-folder__stage"
        onClick={handleToggle}
        onKeyDown={handleStageKeyDown}
        onPointerMove={handleStagePointerMove}
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={() => {
          dragOriginRef.current = null;
          setIsDragging(false);
          setDragOffset({ x: 0, y: 0 });
        }}
      >
        <div className="sachet-folder__back" aria-hidden="true">
          <div className="sachet-folder__tab" />
        </div>

        <div className="sachet-folder__items">
          {normalizedItems.map((item, idx) => {
            const offset = idx - mid;
            const itemStyle = {
              '--item-index': String(idx),
              '--item-offset': String(offset),
              '--item-abs-offset': String(Math.abs(offset)),
            } as React.CSSProperties;

            return (
              <div
                key={item.id ?? idx}
                role="button"
                tabIndex={isOpen ? 0 : -1}
                aria-label={item.title || `Folder item ${idx + 1}`}
                aria-pressed={zoomedIndex === idx}
                data-zoomed={zoomedIndex === idx ? 'true' : 'false'}
                data-focused={zoomedIndex === idx ? 'true' : 'false'}
                className="sachet-folder__item"
                style={itemStyle}
                onClick={(e) => handleItemActivate(item, idx, e)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleItemActivate(item, idx, e);
                  }
                }}
              >
                {item.content ? (
                  item.content
                ) : item.image ? (
                  <img
                    src={item.image}
                    alt={item.alt || item.title || 'Folder item preview'}
                    className="sachet-folder__item-media"
                  />
                ) : (
                  <>
                    <div className="sachet-folder__item-header">
                      <span className="sachet-folder__item-title">{item.title}</span>
                      {item.badge ? (
                        <span className="sachet-folder__item-badge">{item.badge}</span>
                      ) : null}
                    </div>
                    {item.subtitle ? (
                      <p className="sachet-folder__item-subtitle">{item.subtitle}</p>
                    ) : null}
                    {item.meta ? (
                      <span className="sachet-folder__item-meta">{item.meta}</span>
                    ) : null}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="sachet-folder__front">
          {variant === 'glass' ? (
            <canvas
              ref={canvasRef}
              className="sachet-folder__glass-canvas"
              aria-hidden="true"
            />
          ) : null}
          <div className="sachet-folder__front-content">
            {label ? <span className="sachet-folder__front-label">{label}</span> : null}
            {sublabel ? (
              <span className="sachet-folder__front-sublabel">{sublabel}</span>
            ) : null}
          </div>
        </div>
      </div>

      {label && !sublabel ? (
        <span className="sachet-folder__caption">{label}</span>
      ) : null}
    </div>
  );
}

export default Folder;
