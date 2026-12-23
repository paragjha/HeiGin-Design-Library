"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import styles from "./hold-to-confirm.module.css";
import { cellLit, prefersReducedMotion, useHold } from "./use-hold";

export interface HoldToConfirmProps {
  /** What the button says at rest. Say that it needs a hold: "Hold to delete workspace". */
  label: string;
  /** What it says once the hold completes. Default "Done". */
  doneLabel?: string;
  /** What it says while held; gets the seconds left. Default "Deleting in 1.2 s". */
  countdown?: (seconds: string) => string;
  /** Called when the hold completes. */
  onConfirm?: () => void;
  /** How long to hold, in ms. Default 1600. */
  holdMs?: number;
  /** Go back to the start this long after completing, in ms. Leave unset to stay done. */
  resetMs?: number;
  disabled?: boolean;
  className?: string;
}

const SEGMENTS = 18;
const ROWS = 18;
const GAP = 2.5;
const WAVE_MS = 420;
const TAIL = 5; // segments the finished bar dissolves over
const PALE = [246, 192, 192];
const RED = [214, 58, 68];
const LIGHT_RED = [238, 136, 138];
const DONE = [217, 78, 84];

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * t)).join(" ")})`;

/** `head` is how many segments are full; `wave` (0 to 1) washes the finished bar to one solid red. */
function paint(ctx: CanvasRenderingContext2D, width: number, height: number, head: number, wave: number) {
  ctx.clearRect(0, 0, width, height);
  const seg = (width + GAP) / SEGMENTS;
  const cell = height / ROWS;
  const cols = Math.max(1, Math.round((seg - GAP) / cell)); // whole cells, so their edges stay sharp
  for (let s = 0; s < SEGMENTS; s++) {
    const left = Math.round(s * seg);
    const fill = Math.min(1, Math.max(0, wave ? (head * (1 + TAIL / SEGMENTS) - s) / TAIL : head - s));
    const age = Math.min(1, Math.max(0, (head - s - 1) / 2)); // 0 just filled, 1 settled
    const washed = Math.min(1, Math.max(0, wave * (SEGMENTS + 6) - s) / 6);
    const base = washed > 0 ? mix(LIGHT_RED, DONE, washed) : "";
    const a = base || mix(PALE, RED, age);
    const b = base || mix(PALE, LIGHT_RED, Math.min(1, age * 1.6));
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < cols; x++) {
        const lit = cellLit(x, y, fill);
        ctx.fillStyle = !lit ? "rgb(255 255 255 / 0.045)" : base || (fill < 1 ? mix(RED, LIGHT_RED, 0.35) : (x + y) % 2 ? a : b);
        ctx.fillRect(left + x * cell, y * cell, cell - 0.5, cell - 0.5);
      }
    }
  }
}

/**
 * A button for actions that can't be undone: hold it and a bar of pixels fills segment by segment
 * while the label counts down. Let go early and it drains; hold to the end and a wave turns it solid.
 */
export function HoldToConfirm({
  label,
  doneLabel = "Done",
  countdown = (s) => `Deleting in ${s} s`,
  onConfirm,
  holdMs = 1600,
  resetMs,
  disabled,
  className,
}: HoldToConfirmProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const state = React.useRef({ progress: 0, wave: 0, doneAt: 0 });
  const [left, setLeft] = React.useState("");
  const [washed, setWashed] = React.useState(false); // still red from a finished hold

  const draw = React.useCallback(() => {
    const el = canvas.current;
    const ctx = el?.getContext?.("2d");
    if (!el || !ctx || !el.clientWidth) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(el.clientWidth * dpr);
    const h = Math.round(el.clientHeight * dpr);
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(ctx, el.clientWidth, el.clientHeight, state.current.progress * SEGMENTS, state.current.wave);
  }, []);

  const onFrame = (progress: number, now: number) => {
    const s = state.current;
    s.progress = progress;
    if (progress === 1) {
      s.doneAt ||= now;
      s.wave = prefersReducedMotion() ? 1 : Math.min(1, (now - s.doneAt) / WAVE_MS);
    } else {
      s.doneAt = 0;
      if (progress === 0 || phaseRef.current === "holding") s.wave = 0; // a drain after `done` keeps the solid red
    }
    setLeft(((holdMs * (1 - progress)) / 1000).toFixed(1));
    setWashed(s.wave > 0);
    draw();
    return progress === 1 && s.wave < 1;
  };

  const { phase, handlers, reset } = useHold({ ms: holdMs, drainMs: washed ? 640 : 260, disabled, onComplete: onConfirm, onFrame });
  const phaseRef = React.useRef(phase);
  React.useLayoutEffect(() => {
    phaseRef.current = phase;
  });

  React.useEffect(() => {
    draw();
    if (typeof ResizeObserver === "undefined" || !canvas.current) return;
    const ro = new ResizeObserver(draw);
    ro.observe(canvas.current);
    return () => ro.disconnect();
  }, [draw]);

  const done = phase === "done";
  React.useEffect(() => {
    if (!done || resetMs === undefined) return;
    const t = setTimeout(() => reset(true), resetMs);
    return () => clearTimeout(t);
  }, [done, resetMs, reset]);

  return (
    <>
      <button
        type="button"
        className={cn(styles.button, className)}
        data-phase={phase}
        aria-label={done ? doneLabel : label}
        aria-disabled={disabled || done || undefined}
        {...handlers}
      >
        <canvas ref={canvas} className={styles.cells} aria-hidden="true" />
        <span className={styles.label} aria-hidden="true">
          {(done || washed) && (
            <svg className={styles.check} viewBox="0 0 16 16" fill="none">
              <path d="M3 8.6 6.4 12 13 4.6" pathLength={1} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {done || washed ? doneLabel : phase === "holding" ? countdown(left) : label}
        </span>
      </button>
      <span role="status" className={styles.sr}>
        {done ? doneLabel : ""}
      </span>
    </>
  );
}
