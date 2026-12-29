'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import './SachetCursor.css';

export type SachetCursorState =
  | 'default'
  | 'hover'
  | 'processing'
  | 'threat'
  | 'success';

type OverrideState = Exclude<SachetCursorState, 'default' | 'hover'> | null;

type StateListener = (state: OverrideState) => void;

const stateListeners = new Set<StateListener>();
let currentOverride: OverrideState = null;

function notifyOverride(next: OverrideState) {
  currentOverride = next;
  stateListeners.forEach((listener) => listener(next));
}

export function setCursorState(state: SachetCursorState | null): void {
  if (!state || state === 'default' || state === 'hover') {
    notifyOverride(null);
    return;
  }
  notifyOverride(state);
}

export async function withCursorState<T>(
  state: Exclude<SachetCursorState, 'default' | 'hover'>,
  fn: () => Promise<T> | T
): Promise<T> {
  const previous = currentOverride;
  notifyOverride(state);
  try {
    return await fn();
  } finally {
    notifyOverride(previous);
  }
}

interface SachetCursorContextValue {
  setCursorState: (state: SachetCursorState | null) => void;
  clearCursorState: () => void;
  withCursorState: typeof withCursorState;
}

const SachetCursorContext = React.createContext<SachetCursorContextValue>({
  setCursorState,
  clearCursorState: () => setCursorState(null),
  withCursorState,
});

export function SachetCursorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = React.useMemo<SachetCursorContextValue>(
    () => ({
      setCursorState,
      clearCursorState: () => setCursorState(null),
      withCursorState,
    }),
    []
  );

  return (
    <SachetCursorContext.Provider value={value}>
      {children}
    </SachetCursorContext.Provider>
  );
}

export function useSachetCursor(): SachetCursorContextValue {
  return React.useContext(SachetCursorContext);
}

const NATIVE_CURSOR_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], [data-native-cursor="true"]';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, .gooey-nav__link, [data-cursor="hover"]';

const SCOPED_STATE_SELECTOR = '[data-cursor-state]';

function resolveScopedState(target: EventTarget | null): OverrideState {
  if (!(target instanceof Element)) return null;
  const scoped = target.closest(SCOPED_STATE_SELECTOR);
  const raw = scoped?.getAttribute('data-cursor-state');
  if (raw === 'processing' || raw === 'threat' || raw === 'success') {
    return raw;
  }
  return null;
}

function isNativeInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(NATIVE_CURSOR_SELECTOR));
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(INTERACTIVE_SELECTOR));
}

export function SachetCursor() {
  const pathname = usePathname();
  const cursorRef = React.useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = React.useState(false);

  // Detect fine pointer + no reduced motion
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const noHoverMq = window.matchMedia('(hover: none)');
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const canEnable =
        !coarseMq.matches && !noHoverMq.matches && !reducedMq.matches;
      setEnabled(canEnable);
      document.documentElement.classList.toggle(
        'sachet-cursor-active',
        canEnable
      );
    };

    evaluate();
    coarseMq.addEventListener('change', evaluate);
    noHoverMq.addEventListener('change', evaluate);
    reducedMq.addEventListener('change', evaluate);

    return () => {
      document.documentElement.classList.remove('sachet-cursor-active');
      coarseMq.removeEventListener('change', evaluate);
      noHoverMq.removeEventListener('change', evaluate);
      reducedMq.removeEventListener('change', evaluate);
    };
  }, []);

  // Auto-reset override state on route change
  React.useEffect(() => {
    notifyOverride(null);
    if (cursorRef.current) {
      cursorRef.current.dataset.state = 'default';
    }
  }, [pathname]);

  // Pointer & rAF loop (zero React setState on pointermove)
  React.useEffect(() => {
    if (!enabled) return;
    const el = cursorRef.current;
    if (!el) return;

    let pointerX = -100;
    let pointerY = -100;
    let rafId = 0;
    let dirty = false;
    let scopedState: OverrideState = null;
    let isHoveringInteractive = false;

    const applyVisualState = () => {
      const next: SachetCursorState =
        currentOverride ??
        scopedState ??
        (isHoveringInteractive ? 'hover' : 'default');
      if (el.dataset.state !== next) {
        el.dataset.state = next;
      }
    };

    const scheduleFrame = () => {
      if (dirty) return;
      dirty = true;
      rafId = window.requestAnimationFrame(() => {
        dirty = false;
        const x = Number(pointerX.toFixed(1));
        const y = Number(pointerY.toFixed(1));
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      el.dataset.visible = 'true';

      if (isNativeInputTarget(event.target)) {
        el.dataset.native = 'true';
      } else {
        el.dataset.native = 'false';
      }

      scopedState = resolveScopedState(event.target);
      isHoveringInteractive = isInteractiveTarget(event.target);
      applyVisualState();
      scheduleFrame();
    };

    const handlePointerDown = (event: PointerEvent) => {
      el.dataset.pressed = 'true';
      scopedState = resolveScopedState(event.target);
      applyVisualState();
    };

    const handlePointerUp = () => {
      el.dataset.pressed = 'false';
    };

    const handlePointerLeave = () => {
      el.dataset.visible = 'false';
      el.dataset.pressed = 'false';
      scopedState = null;
      isHoveringInteractive = false;
      applyVisualState();
    };

    const handleWindowBlur = () => {
      el.dataset.visible = 'false';
      el.dataset.pressed = 'false';
      scopedState = null;
      isHoveringInteractive = false;
      notifyOverride(null);
      applyVisualState();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleWindowBlur();
      }
    };

    const handleOverrideChange: StateListener = () => {
      applyVisualState();
    };

    stateListeners.add(handleOverrideChange);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      stateListeners.delete(handleOverrideChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="sachet-cursor"
      data-state="default"
      data-visible="false"
      data-native="false"
      data-pressed="false"
    >
      <div className="sachet-cursor__inner">
        {/* Default: Compact SACHET shield-pointer (28px, hotspot 2,2) */}
        <svg
          className="sachet-cursor__glyph sachet-cursor__glyph--default"
          viewBox="0 0 28 28"
          fill="none"
        >
          <path
            d="M3 2.5L21.5 11.2L13.4 13.8L10.8 21.9L3 2.5Z"
            style={{ fill: 'var(--surface-2)', stroke: 'var(--cyan-400)' }}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 15.5L23.5 17.6V21.2C23.5 23.8 21.2 25.5 17.5 26.5C13.8 25.5 11.5 23.8 11.5 21.2V17.6L17.5 15.5Z"
            style={{ fill: 'var(--bg-elevated)', stroke: 'var(--cyan-300)' }}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle
            cx="17.5"
            cy="20.6"
            r="1.4"
            style={{ fill: 'var(--cyan-400)' }}
          />
        </svg>

        {/* Hover: Subtle cyan circular pulse (32px, hotspot 16,16) */}
        <div className="sachet-cursor__glyph sachet-cursor__glyph--hover">
          <div className="sachet-cursor__hover-ring" />
        </div>

        {/* Processing: Rotating intelligence ring (32px, hotspot 16,16) */}
        <svg
          className="sachet-cursor__glyph sachet-cursor__glyph--processing sachet-cursor__spin-ring"
          viewBox="0 0 32 32"
          fill="none"
        >
          <circle
            cx="16"
            cy="16"
            r="12"
            style={{ stroke: 'var(--border-subtle)' }}
            strokeWidth="2.5"
          />
          <path
            d="M16 4A12 12 0 0 1 28 16"
            style={{ stroke: 'var(--cyan-400)' }}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle
            cx="16"
            cy="16"
            r="2.5"
            style={{ fill: 'var(--cyan-300)' }}
          />
        </svg>

        {/* Threat: Red warning shield (30px, hotspot 15,15) */}
        <svg
          className="sachet-cursor__glyph sachet-cursor__glyph--threat"
          viewBox="0 0 30 30"
          fill="none"
        >
          <path
            d="M15 3L25 7V14.5C25 20.4 20.8 24.9 15 27C9.2 24.9 5 20.4 5 14.5V7L15 3Z"
            style={{ fill: 'var(--danger-soft)', stroke: 'var(--danger-400)' }}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M15 10V16"
            style={{ stroke: 'var(--danger-400)' }}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle
            cx="15"
            cy="20"
            r="1.3"
            style={{ fill: 'var(--danger-400)' }}
          />
        </svg>

        {/* Success: Green shield-check (30px, hotspot 15,15) */}
        <svg
          className="sachet-cursor__glyph sachet-cursor__glyph--success"
          viewBox="0 0 30 30"
          fill="none"
        >
          <path
            d="M15 3L25 7V14.5C25 20.4 20.8 24.9 15 27C9.2 24.9 5 20.4 5 14.5V7L15 3Z"
            style={{ fill: 'var(--success-soft)', stroke: 'var(--success-400)' }}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M10.8 15.3L13.8 18.3L19.5 12.2"
            style={{ stroke: 'var(--success-400)' }}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default SachetCursor;
