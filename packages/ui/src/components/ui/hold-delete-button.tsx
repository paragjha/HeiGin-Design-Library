"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import styles from "./hold-delete-button.module.css";
import { lettersLeft, prefersReducedMotion, useHold } from "./use-hold";

export interface HoldDeleteButtonProps {
  /** What the button says, and what gets typed away while it is held. Default "Delete". */
  label?: string;
  /** Called when the hold completes. */
  onDelete?: () => void;
  /** Called when Undo is pressed. Undo stays on screen until then, so remove the button yourself once undo no longer applies. */
  onUndo?: () => void;
  undoLabel?: string;
  /** How long to hold, in ms. Default 1400. */
  holdMs?: number;
  /** `dark` pill for light pages (default), `light` pill for dark pages. */
  tone?: "dark" | "light";
  /** What a screen reader hears once the hold completes. Default "Deleted. Undo is available." */
  doneMessage?: string;
  disabled?: boolean;
  className?: string;
}

const H = 56; // pill height, and the width of the circle it ends as
const BIN_X = H / 2; // the bin's centre: already the middle of that circle
const TEXT_X = 48;
const PAD = 22;
const PITCH = 4;
const CELL = 3; // whole pixels, so the grid stays sharp
const RETYPE_MS = 420;
const SPIN_MS = [180, 430] as const; // the full grid twists into the bin between these times after the hold

function hash(x: number, y: number) {
  let h = Math.imul(x + 11, 374761393) + Math.imul(y + 7, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The pixels: a faint grid that fills from the bottom with an uneven edge, brightens as one (`flash`, 0 to 1), then twists into the bin (`spin`, 0 to 1). */
function paintPixels(ctx: CanvasRenderingContext2D, width: number, level: number, t: number, flash: number, spin: number, grid: string) {
  ctx.clearRect(0, 0, width, H);
  const rows = H / PITCH;
  const cols = Math.ceil((spin > 0 ? H : width) / PITCH);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const r = hash(x, y);
      const lit = level * 1.55 - (rows - y - 0.5) / rows - r * 0.45;
      let px = x * PITCH;
      let py = y * PITCH;
      let size = CELL;
      if (lit <= 0) {
        if (spin > 0) continue;
        ctx.globalAlpha = 1;
        ctx.fillStyle = grid;
      } else {
        const fresh = Math.max(0, 1 - lit * 3.2); // newly lit pixels are paler, then settle
        const flicker = 0.5 + 0.5 * Math.sin(t * 5 + r * 40);
        const deep = Math.min(1, lit) * (1 - x / cols) * 0.7;
        ctx.globalAlpha = Math.min(1, lit * 9) * (1 - spin ** 4);
        if (!spin) {
          ctx.fillStyle = "#06302f"; // the gaps darken with the pixels
          ctx.fillRect(px, py, PITCH, PITCH);
        }
        const light = 35 + fresh * 24 + flicker * 5 - deep * 9 + r * 4;
        ctx.fillStyle = `hsl(${174 + deep * 14 * (1 - flash)} ${66 - fresh * 12 + flash * 10}% ${light + (42 - light) * flash}%)`;
      }
      if (spin > 0) {
        const dx = px + CELL / 2 - BIN_X;
        const dy = py + CELL / 2 - H / 2;
        const turn = spin * 2.4 * Math.max(0, 1 - Math.hypot(dx, dy) / 46);
        const k = 1 - spin * spin;
        px = BIN_X + (dx * Math.cos(turn) - dy * Math.sin(turn)) * k - CELL / 2;
        py = H / 2 + (dx * Math.sin(turn) + dy * Math.cos(turn)) * k - CELL / 2;
        size = CELL * (0.4 + 0.6 * k);
      }
      ctx.fillRect(px, py, size, size);
    }
  }
  ctx.globalAlpha = 1;
}

/** Throws one letter out of the label, over the top edge and into the bin. `layers` are the part behind the pill and the part inside it. */
function tossLetter(char: string, x: number, layers: (HTMLElement | null)[]) {
  const frames = Array.from({ length: 13 }, (_, i) => {
    const u = i / 12;
    const lift = -4 * 40 * u * (1 - u);
    return {
      transform: `translate(${x + (BIN_X - x) * u}px, ${lift + 3 * u}px) translate(-50%, -50%) rotate(${-32 * Math.sin(u * 5)}deg) scale(${1 - 0.45 * u ** 3})`,
      opacity: u > 0.9 ? 0 : 1,
    };
  });
  for (const layer of layers) {
    if (!layer?.animate) continue;
    const el = document.createElement("span");
    el.textContent = char;
    el.className = styles.flying!;
    layer.append(el);
    el.animate(frames, { duration: 460, easing: "linear", fill: "both" }).onfinish = () => el.remove();
  }
}

/**
 * A delete button you press and hold. The label types itself away, each letter hopping into the
 * open bin while pixels fill the pill from below; hold to the end and it folds into a small bin
 * with an Undo. Let go early and the label types itself back.
 */
export function HoldDeleteButton({
  label = "Delete",
  onDelete,
  onUndo,
  undoLabel = "Undo",
  holdMs = 1400,
  tone = "dark",
  doneMessage = "Deleted. Undo is available.",
  disabled,
  className,
}: HoldDeleteButtonProps) {
  const chars = React.useMemo(() => Array.from(label), [label]);
  const [count, setCount] = React.useState(chars.length);
  const [edges, setEdges] = React.useState<number[]>([]); // right edge of each letter, measured
  const text = React.useRef<HTMLSpanElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const behind = React.useRef<HTMLSpanElement>(null);
  const inside = React.useRef<HTMLSpanElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const hintId = React.useId();
  const live = React.useRef({ shown: chars.length, last: 0, doneAt: 0 });

  const fullWidth = edges.length ? TEXT_X + edges[edges.length - 1]! + PAD : 0;

  React.useLayoutEffect(() => {
    live.current.shown = chars.length;
    setCount(chars.length);
    const measure = () => {
      const spans = Array.from(text.current?.children ?? []) as HTMLElement[];
      setEdges(spans.map((s) => s.offsetLeft + s.offsetWidth));
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, [chars]);

  const onFrame = (progress: number, now: number) => {
    const s = live.current;
    const still = prefersReducedMotion();
    const dt = s.last ? Math.min(64, now - s.last) : 0;
    s.last = now;
    const target = lettersLeft(progress, chars.length);
    const before = Math.ceil(s.shown);
    if (phaseRef.current === "idle") s.shown = Math.min(chars.length, s.shown + (dt / RETYPE_MS) * chars.length);
    else s.shown = Math.min(s.shown, target);
    const after = Math.ceil(s.shown);
    if (after !== before) {
      setCount(after);
      if (after < before && !still) {
        for (let i = after; i < before; i++) {
          if (chars[i]!.trim()) tossLetter(chars[i]!, TEXT_X + ((edges[i - 1] ?? 0) + (edges[i] ?? 0)) / 2, [behind.current, inside.current]);
        }
      }
    }

    if (progress === 1) s.doneAt ||= now;
    else s.doneAt = 0;
    const since = s.doneAt ? now - s.doneAt : 0;
    const spin = still ? Number(since > 0) : Math.min(1, Math.max(0, (since - SPIN_MS[0]) / (SPIN_MS[1] - SPIN_MS[0])));

    const el = canvas.current;
    const ctx = el?.getContext?.("2d");
    if (el && ctx) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(fullWidth * dpr);
      if (el.width !== w) {
        el.width = w;
        el.height = H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (progress > 0 && spin < 1) paintPixels(ctx, fullWidth, progress, still ? 0 : now / 1000, Math.min(1, since / 140), spin, tone === "dark" ? "rgb(255 255 255 / 0.085)" : "rgb(0 0 0 / 0.08)");
      else ctx.clearRect(0, 0, fullWidth, H);
    }

    const busy = progress === 1 ? spin < 1 : s.shown < chars.length;
    if (!busy && progress === 0) s.last = 0;
    return busy;
  };

  const { phase, handlers, reset } = useHold({ ms: holdMs, drainMs: 480, disabled, onComplete: onDelete, onFrame });
  const phaseRef = React.useRef(phase);
  React.useLayoutEffect(() => {
    phaseRef.current = phase;
  });

  const done = phase === "done";
  const caretX = TEXT_X + (count ? (edges[count - 1] ?? 0) : 0) + 5;
  const width = !edges.length ? undefined : done ? H : count === chars.length && phase === "idle" ? fullWidth : caretX + PAD - 3;

  return (
    <span className={cn(styles.root, className)} data-phase={phase} data-tone={tone} data-typing={(phase === "idle" && count < chars.length) || undefined} data-disabled={disabled || undefined} style={fullWidth ? { width: fullWidth } : undefined}>
      <button ref={button} type="button" className={styles.hit} aria-label={label} aria-describedby={hintId} aria-disabled={disabled || done || undefined} {...handlers}>
        <span className={styles.pill} style={{ width }} aria-hidden="true">
          <span ref={behind} className={styles.behind} />
          <span className={styles.body}>
            <canvas ref={canvas} className={styles.pixels} style={{ width: fullWidth }} />
            <svg className={styles.bin} viewBox="0 0 20 24" fill="none">
              <g className={styles.lid}>
                <path d="M2.5 6.5h15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M7 5.6V4.4c0-.9.6-1.5 1.5-1.5h3c.9 0 1.5.6 1.5 1.5v1.2" stroke="currentColor" strokeWidth="2.2" />
              </g>
              <path fillRule="evenodd" clipRule="evenodd" d="M3.6 9.4h12.8l-.7 9.4a2.6 2.6 0 0 1-2.6 2.4H6.9a2.6 2.6 0 0 1-2.6-2.4L3.6 9.4Zm3.9 2.7V18h1.9v-5.9H7.5Zm3.1 0V18h1.9v-5.9h-1.9Z" fill="currentColor" />
            </svg>
            <span ref={text} className={styles.text}>
              {chars.map((c, i) => (
                <span key={i} className={styles.char} data-off={i >= count || undefined}>
                  {c}
                </span>
              ))}
            </span>
            <span ref={inside} className={styles.inside} />
            <span className={styles.caret} style={{ transform: `translateX(${caretX}px)` }} />
          </span>
          <span className={styles.puff}>
            <i />
            <i />
            <i />
          </span>
        </span>
      </button>
      {done && (
        <button
          type="button"
          className={styles.undo}
          onClick={() => {
            reset();
            button.current?.focus({ preventScroll: true }); // Undo is about to unmount
            onUndo?.();
          }}
        >
          {undoLabel}
        </button>
      )}
      <span id={hintId} className={styles.sr}>
        Press and hold
      </span>
      <span role="status" className={styles.sr}>
        {done ? doneMessage : ""}
      </span>
    </span>
  );
}
