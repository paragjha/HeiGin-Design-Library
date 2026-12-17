"use client";

import * as React from "react";
import { cn, prefersReducedMotion, useInView } from "@/lib/playful-utils";

export type StickAction = "run" | "raise" | "trudge" | "idle";
export type StickTrack = { action: string; from: number; to: number };

type Limb = [number, number]; // [upper angle, lower bend] in degrees; 0 points straight down
type Pose = { x: number; y: number; lean: number; armL: Limb; armR: Limb; legL: Limb; legR: Limb; trophy?: boolean };

const TAU = Math.PI * 2;
const rad = (d: number) => (d * Math.PI) / 180;

function poseFor(action: StickAction, t: number, phase: number, hold = false): Omit<Pose, "x" | "y"> & { dx: number; dy: number } {
  const s = Math.sin(t * TAU + phase);
  switch (action) {
    case "run":
      return { dx: 0, dy: -Math.abs(s) * 4, lean: 10, legL: [s * 38, 30 + s * 20], legR: [-s * 38, 30 - s * 20], armL: [-s * 40, -60], armR: [s * 40, -60] };
    case "raise":
      return { dx: 0, dy: -Math.abs(s) * 7, lean: 0, legL: [12, 4], legR: [-12, 4], armL: [150 + s * 12, 10], armR: [-150 - s * 12, -10], trophy: hold };
    case "trudge":
      return { dx: 0, dy: -Math.abs(s) * 1.5, lean: 16, legL: [s * 14, 10], legR: [-s * 14, 10], armL: [6, 4], armR: [-6, -4] };
    default:
      return { dx: 0, dy: s * 0.8, lean: 0, legL: [10, 2], legR: [-10, 2], armL: [18, 8], armR: [-18, -8] };
  }
}

function Figure({ pose, photo, index, color }: { pose: Pose; photo?: string; index: number; color: string }) {
  const seg = (ox: number, oy: number, [a, b]: Limb, len: number) => {
    const kx = ox + Math.sin(rad(a)) * len;
    const ky = oy + Math.cos(rad(a)) * len;
    const fx = kx + Math.sin(rad(a + b)) * len;
    const fy = ky + Math.cos(rad(a + b)) * len;
    return { d: `M${ox} ${oy} L${kx.toFixed(1)} ${ky.toFixed(1)} L${fx.toFixed(1)} ${fy.toFixed(1)}`, end: [fx, fy] as const };
  };
  const shoulder = -30;
  const armL = seg(0, shoulder, pose.armL, 14);
  const armR = seg(0, shoulder, pose.armR, 14);
  const id = `sp-head-${index}`;
  return (
    <g className="sp-fig" transform={`translate(${pose.x.toFixed(1)} ${pose.y.toFixed(1)}) rotate(${pose.lean}) scale(1.45)`}>
      <path d={seg(0, 0, pose.legL, 16).d} />
      <path d={seg(0, 0, pose.legR, 16).d} />
      <path d={`M0 0 L0 ${shoulder - 4}`} />
      <path d={armL.d} />
      <path d={armR.d} />
      {pose.trophy && (
        <g transform={`translate(${armR.end[0].toFixed(1)} ${(armR.end[1] - 9).toFixed(1)})`} className="sp-trophy">
          <path d="M-7 -6 H7 V0 C7 6 -7 6 -7 0 Z M-7 -4 C-12 -4 -12 2 -6 3 M7 -4 C12 -4 12 2 6 3 M0 5 V10 M-5 11 H5" />
        </g>
      )}
      <clipPath id={id}>
        <circle cx="0" cy={shoulder - 17} r="13" />
      </clipPath>
      {photo ? (
        <image href={photo} x={-13} y={shoulder - 30} width="26" height="26" clipPath={`url(#${id})`} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <circle cx="0" cy={shoulder - 17} r="13" fill={color} stroke="none" opacity="0.35" />
      )}
      <circle cx="0" cy={shoulder - 17} r="13" fill="none" />
    </g>
  );
}

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/** A sticky note: a slightly skewed square with a scribbled line. */
function Note({ x, y, tilt, hot }: { x: number; y: number; tilt: number; hot?: boolean }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})`} className={hot ? "sp-note sp-note-hot" : "sp-note"}>
      <path d="M-11 -9 L11 -10 L12 9 L-10 10 Z" />
      <path d="M-6 -2 L6 -3 M-6 3 L2 3" className="sp-note-ink" />
    </g>
  );
}

/**
 * The team board on an easel, sketched with a slight wobble: three columns, sticky notes, and one
 * note that flies from Doing into Done every loop.
 */
function Board({ t, labels }: { t: number; labels: [string, string, string] }) {
  const cols = [334, 400, 466];
  const fly = ease(Math.min(1, Math.max(0, (t - 0.35) / 0.3)));
  const fx = 400 + (466 - 400) * fly;
  const fy = 104 - Math.sin(fly * Math.PI) * 34 + fly * 18;
  return (
    <g className="sp-goal">
      <path d="M298 144 L298 44 Q400 40 502 44 L502 144 Q400 146 298 144" />
      <path d="M366 66 L367 140 M434 66 L433 140" className="sp-net" />
      <path d="M312 145 L292 236 M488 145 L508 236" />
      {labels.map((l, i) => (
        <text key={l} x={cols[i]} y="60" textAnchor="middle" className="sp-board-label">
          {l}
        </text>
      ))}
      <Note x={334} y={84} tilt={-4} />
      <Note x={331} y={112} tilt={3} />
      <Note x={466} y={84} tilt={2} />
      <Note x={fx} y={fy} tilt={-3 + fly * 365} hot />
      {fly > 0.98 && t < 0.8 && (
        <text x="490" y={70 - (t - 0.65) * 60} className="sp-plus-one">
          +1
        </text>
      )}
    </g>
  );
}

const SPOTS = [
  { x: 50, y: 300 },
  { x: 165, y: 292 },
  { x: 330, y: 262 },
  { x: 470, y: 262 },
  { x: 635, y: 292 },
  { x: 750, y: 300 },
];

/**
 * Stick figures with photo heads celebrating around the team board. Each figure follows a track: what it does
 * and when, as a share of the loop. Driven by one clock, so a timeline can sit beside it in step.
 */
export function StickScene({
  tracks,
  photos,
  seconds = 6,
  className,
  onTime,
  tone = "dark",
  board = ["TO DO", "DOING", "DONE"],
}: {
  tracks: StickTrack[];
  photos: string[];
  seconds?: number;
  className?: string;
  onTime?: (t: number) => void;
  tone?: "dark" | "light";
  /** The three column headings on the board. */
  board?: [string, string, string];
}) {
  const root = React.useRef<SVGSVGElement>(null);
  const seen = useInView(root);
  const [t, setT] = React.useState(0.35);
  const report = React.useRef(onTime);
  const resume = React.useRef(0.35); // where a paused loop picks up again
  React.useEffect(() => {
    report.current = onTime;
  });
  React.useEffect(() => {
    if (!seen || prefersReducedMotion()) return;
    let raf = 0;
    const start = performance.now() - resume.current * seconds * 1000;
    const tick = (now: number) => {
      const v = (((now - start) / 1000) % seconds) / seconds;
      resume.current = v;
      setT(v);
      report.current?.(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, seconds]);

  const colors = ["#ff8a65", "#ffb74d", "#f06292", "#9575cd", "#4fc3f7", "#81c784"];
  return (
    <svg ref={root} viewBox="0 0 800 320" className={cn("sp-stick", tone === "light" && "sp-stick-light", className)} aria-hidden="true">
      <Board t={t} labels={board} />
      {tracks.slice(0, SPOTS.length).map((tr, i) => {
        const on = t >= tr.from && t <= tr.to;
        const local = on ? (t - tr.from) / (tr.to - tr.from) : t < tr.from ? 0 : 1;
        const action = (on ? tr.action : "idle") as StickAction;
        const p = poseFor(action, t * (action === "trudge" ? 3 : 6), i * 1.3, tr.action === "raise");
        const dir = SPOTS[i]!.x < 400 ? 1 : -1;
        const travel = tr.action === "run" ? local * 70 * dir : tr.action === "trudge" ? local * -40 * dir : 0;
        const pose: Pose = { ...p, x: SPOTS[i]!.x + travel, y: SPOTS[i]!.y + p.dy, lean: p.lean * dir, trophy: p.trophy };
        return <Figure key={i} pose={pose} photo={photos[i]} index={i} color={colors[i % colors.length]!} />;
      })}
    </svg>
  );
}
