import * as React from "react";

// Press-and-hold progress and its helpers, shared by HoldDeleteButton and HoldToConfirm. Not a component of its own.

export type HoldPhase = "idle" | "holding" | "done";

export interface UseHoldOptions {
  /** How long the press must last, in ms. */
  ms: number;
  /** How long a full bar takes to drain after an early release, in ms. */
  drainMs: number;
  disabled?: boolean;
  onComplete?: () => void;
  /** Called every frame while the progress (0 to 1) moves. Return true to keep the frames coming, for motion that outlasts the hold. */
  onFrame?: (progress: number, now: number) => boolean | void;
}

/** Moves hold progress on by `dt` ms: up while held, down once released. */
export function stepHold(progress: number, held: boolean, dt: number, ms: number, drainMs: number): number {
  const next = held ? progress + dt / Math.max(1, ms) : progress - dt / Math.max(1, drainMs);
  return Math.min(1, Math.max(0, next));
}

/**
 * Hold a pointer, Space or Enter until the progress reaches 1. Letting go early drains it back.
 * Assistive tech can't hold a button, so its plain click runs the whole hold by itself.
 */
export function useHold(options: UseHoldOptions) {
  const [phase, setPhase] = React.useState<HoldPhase>("idle");
  const latest = React.useRef(options);
  React.useEffect(() => {
    latest.current = options;
  });
  const s = React.useRef({ progress: 0, held: false, done: false, raf: 0, last: 0 });

  const run = React.useCallback(() => {
    const st = s.current;
    if (st.raf) return;
    st.last = 0;
    const tick = (now: number) => {
      const { ms, drainMs, onFrame, onComplete } = latest.current;
      const dt = st.last ? now - st.last : 0;
      st.last = now;
      if (!st.done) st.progress = stepHold(st.progress, st.held, dt, ms, drainMs);
      const busy = onFrame?.(st.progress, now);
      if (st.held && st.progress === 1) {
        st.held = false;
        st.done = true;
        setPhase("done");
        onComplete?.();
      }
      st.raf = st.held || busy || (!st.done && st.progress > 0) ? requestAnimationFrame(tick) : 0;
    };
    st.raf = requestAnimationFrame(tick);
  }, []);

  const start = React.useCallback(() => {
    const st = s.current;
    if (latest.current.disabled || st.held || st.done) return;
    st.held = true;
    setPhase("holding");
    run();
  }, [run]);

  const cancel = React.useCallback(() => {
    if (!s.current.held) return;
    s.current.held = false;
    setPhase("idle");
  }, []);

  /** Back to the start after `done`: at once, or with `drain` the way an early release goes. */
  const reset = React.useCallback((drain = false) => {
    Object.assign(s.current, { progress: drain ? 1 : 0, held: false, done: false });
    setPhase("idle");
    run();
  }, [run]);

  React.useEffect(() => {
    const st = s.current;
    // Switching window or tab swallows the release, so treat it as one.
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [cancel]);

  const isHoldKey = (e: React.KeyboardEvent) => e.key === " " || e.key === "Enter";
  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button === 0) start();
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onBlur: cancel,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!isHoldKey(e)) return;
      e.preventDefault(); // no native click: a tap on Enter must not count as a hold
      if (!e.repeat) start();
    },
    onKeyUp: (e: React.KeyboardEvent) => {
      if (!isHoldKey(e)) return;
      e.preventDefault();
      cancel();
    },
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0) start();
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(), // long press on touch
  };

  return { phase, handlers, reset };
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
}

/** How many characters of a label are left at this point of the hold. They are gone by 85%, so the fill can finish after them. */
export function lettersLeft(progress: number, count: number): number {
  return Math.max(0, Math.ceil(count * (1 - progress / 0.85)));
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Whether a cell is lit when its segment is `fill` (0 to 1) full: sparse dots, then a checkerboard, then solid. */
export function cellLit(x: number, y: number, fill: number): boolean {
  return fill > (BAYER[(y % 4) * 4 + (x % 4)]! + 0.5) / 16;
}
