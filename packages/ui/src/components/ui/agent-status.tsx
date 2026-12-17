"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import styles from "./agent-status.module.css";

export type AgentStatusKind = "thinking" | "searching" | "writing" | "running" | "asking";

export interface AgentStatusProps {
  /** What the agent is doing. Each has its own sprite and colour. */
  status?: AgentStatusKind;
  /** Text beside the icon. Defaults to "Thinking..", "Searching.." and so on. Pass `null` for the icon alone. */
  label?: React.ReactNode | null;
  /** One pixel of the sprite, in CSS px. The sprite is 5 × 5. Default 5. */
  pixel?: number;
  /** Freeze on the current frame. */
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const LABELS: Record<AgentStatusKind, string> = {
  thinking: "Thinking..",
  searching: "Searching..",
  writing: "Writing..",
  running: "Running code..",
  asking: "Asking you..",
};

/** A frame is five rows of five cells: "." off, "1" deep, "2" base, "3" light. "#" takes a shade from the shimmer. */
type Frame = string;
const FPS = 12;

const f = (...rows: string[]): Frame => rows.join("");

const RING = f(".###.", "#...#", "#...#", "#...#", ".###.");
const THICK = f(".###.", "##.##", "#...#", "##.##", ".###.");
const QUADS = f(".#.#.", "##.##", ".....", "##.##", ".#.#.");
const HASH = f(".#.#.", "#####", ".#.#.", "#####", ".#.#.");
const DISC = f(".###.", "#####", "##.##", "#####", ".###.");
const DIAMOND = f("..#..", ".###.", "##.##", ".###.", "..#..");
const SQUARE = f("#####", "#...#", "#...#", "#...#", "#####");
// The small states the ring shrinks through before it grows back.
const SMALL_RING = f(".....", ".###.", ".#.#.", ".###.", ".....");
const SMALL_DIAMOND = f(".....", "..#..", ".#.#.", "..#..", ".....");
const SMALL_PLUS = f(".....", "..#..", ".###.", "..#..", ".....");
const DOT = f(".....", ".....", "..#..", ".....", ".....");

const rep = (frame: Frame, n: number) => Array<Frame>(n).fill(frame);

/** The perimeter of the grid, clockwise from the top-left corner. */
const PERIMETER: [number, number][] = [
  [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3],
  [4, 4], [3, 4], [2, 4], [1, 4], [0, 4], [0, 3], [0, 2], [0, 1],
];

function grid(cells: [number, number, string][]): Frame {
  const out = Array<string>(25).fill(".");
  for (const [x, y, s] of cells) out[y * 5 + x] = s;
  return out.join("");
}

/** Running code: a four-cell tail chasing round the edge, brightest at its head, about a dot. */
const RUNNING: Frame[] = Array.from({ length: 16 }, (_, step) =>
  grid([
    [2, 2, "2"],
    ...[0, 1, 2, 3].map((k): [number, number, string] => {
      const [x, y] = PERIMETER[(step + k) % 16]!;
      return [x, y, k === 3 ? "3" : k === 0 ? "1" : "2"];
    }),
  ]),
);

/**
 * Searching: a small magnifier, a 2 × 2 lens and its handle, tumbling a quarter turn every other frame
 * while it circles the grid, past a dim dot it hasn't found yet.
 */
const LENS: [number, number, string][] = [
  [0, 0, "3"], [1, 0, "2"], [0, 1, "2"], [1, 1, "1"], [2, 1, "2"], [2, 2, "3"],
];
const turn = (cells: [number, number, string][], q: number) =>
  cells.map(([x, y, s]): [number, number, string] => {
    let [a, b] = [x, y];
    for (let i = 0; i < q; i++) [a, b] = [2 - b, a];
    return [a, b, s];
  });
const ORBIT: [number, number][] = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
const SEARCHING: Frame[] = Array.from({ length: 16 }, (_, step) => {
  const [ox, oy] = ORBIT[step % 8]!;
  const lens = turn(LENS, Math.floor(step / 2) % 4).map(([x, y, s]): [number, number, string] => [x + ox, y + oy, s]);
  const target: [number, number, string][] = lens.some(([x, y]) => x === 4 && y === 4) ? [] : [[4, 4, "1"]];
  return grid([...target, ...lens]);
});

/** Writing: three lines that settle, then get wiped and typed again. */
const bars = (a: number, b: number, c: number, hi = -1) =>
  grid([
    ...Array.from({ length: a }, (_, x) => x).map((x): [number, number, string] => [x, 0, x === hi ? "3" : "#"]),
    ...Array.from({ length: b }, (_, x) => x).map((x): [number, number, string] => [x, 2, x === hi ? "3" : "#"]),
    ...Array.from({ length: c }, (_, x) => x).map((x): [number, number, string] => [x, 4, x === hi ? "3" : "#"]),
  ]);
const WRITING: Frame[] = [
  ...[1, 2, 3, 4, 5].map((n) => bars(n, 0, 0)),
  ...[1, 2, 3, 4].map((n) => bars(5, n, 0)),
  ...[1, 2, 3].map((n) => bars(5, 4, n)),
  ...[0, 1, 2, 3, 4, 3, 2, 1, 0].flatMap((hi, i) => [bars(5, 4, i % 4 < 2 ? 3 : 4, hi), bars(5, 4, i % 4 < 2 ? 3 : 4, hi)]),
  ...rep(bars(5, 4, 3), 6),
  // Committed: the lines darken, clear, and a cursor starts the next one.
  bars(5, 4, 3).replace(/#/g, "1"),
  bars(5, 4, 3).replace(/#/g, "1"),
  grid([]),
  grid([]),
  grid([[0, 0, "3"]]),
];

/** Asking: a question mark that shimmers, then is drawn again cell by cell. */
const QUESTION: [number, number][] = [[1, 0], [2, 0], [3, 0], [3, 1], [2, 2], [2, 4]];
const ASKING: Frame[] = [
  ...rep(grid(QUESTION.map(([x, y]) => [x, y, "#"])), 30),
  grid(QUESTION.map(([x, y]) => [x, y, "1"])),
  grid([]),
  grid([]),
  ...QUESTION.map((_, i) => grid(QUESTION.slice(0, i + 1).map(([x, y]) => [x, y, "#"]))),
];

const THINKING: Frame[] = [
  ...rep(RING, 2), ...rep(THICK, 2), ...rep(QUADS, 4), ...rep(RING, 2), ...rep(SQUARE, 1), ...rep(RING, 2),
  ...rep(THICK, 3), ...rep(QUADS, 4), ...rep(HASH, 1), ...rep(DISC, 1), ...rep(DIAMOND, 2),
  SMALL_RING, SMALL_DIAMOND, SMALL_PLUS, ...rep(DOT, 2), SMALL_PLUS, SMALL_RING,
];

const SPRITES: Record<AgentStatusKind, Frame[]> = {
  thinking: THINKING,
  searching: SEARCHING,
  writing: WRITING,
  running: RUNNING,
  asking: ASKING,
};

/** "#" cells take a shade from a diagonal shimmer that moves one cell a frame. */
function shadeAt(cell: string, x: number, y: number, tick: number): string {
  if (cell !== "#") return cell;
  const k = (((x + y - tick) % 5) + 5) % 5;
  return k === 0 ? "3" : k === 3 ? "1" : "2";
}

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * A 5 × 5 pixel sprite and a short label for what an agent is doing: thinking, searching,
 * writing, running code or waiting on you. The sprite steps at 12 frames a second and a
 * highlight runs along the label. Under reduced motion both hold still.
 */
export function AgentStatus({ status = "thinking", label, pixel = 5, paused = false, className, style }: AgentStatusProps) {
  const [tick, setTick] = React.useState(0);
  const root = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    if (paused || reducedMotion()) return;
    let visible = true;
    const io =
      typeof IntersectionObserver !== "undefined" && root.current
        ? new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting))
        : null;
    if (io && root.current) io.observe(root.current);
    const id = setInterval(() => visible && setTick((t) => t + 1), 1000 / FPS);
    return () => {
      clearInterval(id);
      io?.disconnect();
    };
  }, [paused]);

  // A new status starts its sprite from the top.
  const [shown, setShown] = React.useState(status);
  if (shown !== status) {
    setShown(status);
    setTick(0);
  }

  const frames = SPRITES[status];
  const local = tick;
  const frame = frames[local % frames.length]!;
  const text = label === undefined ? LABELS[status] : label;

  return (
    <span
      ref={root}
      className={cn(styles.root, className)}
      data-status={status}
      role="status"
      style={{ "--px": `${pixel}px`, ...style } as React.CSSProperties}
    >
      <svg className={styles.sprite} viewBox="0 0 5 5" aria-hidden="true" shapeRendering="crispEdges">
        {frame.split("").map((cell, i) => {
          if (cell === ".") return null;
          const x = i % 5;
          const y = Math.floor(i / 5);
          return <rect key={i} x={x} y={y} width="1" height="1" data-shade={shadeAt(cell, x, y, local)} />;
        })}
      </svg>
      {text === null ? (
        <span className={styles.sr}>{LABELS[status]}</span>
      ) : typeof text === "string" ? (
        <span className={styles.label}>
          <span className={styles.sr}>{text}</span>
          {text.split("").map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      ) : (
        <span className={styles.label}>{text}</span>
      )}
    </span>
  );
}
