"use client";

import * as React from "react";
import { HeiGinMark } from "@heigin/ui";
import { motionConfig } from "@/lib/motion-config";
import { clamp01, cn, lerp, pairByAngle, prefersReducedMotion, seeded, smoothstep } from "@/lib/motion-utils";

const END = 9.4; // seconds until the last trail has faded
const ACROSS = 78; // dots along one side of the panel
const FADE = 1.6; // seconds a trail stays after its dot has landed

interface Dot {
  x: number;
  y: number;
  /** Bend of the path. */
  bx: number;
  by: number;
  toX: number;
  toY: number;
  /** Hollow on the edge, and hollow in the mark. */
  hollow: readonly [boolean, boolean];
  r: number;
  pop: number;
  leave: number;
  travel: number;
}

/** The mark packed with dots: centre points on a honeycomb, scaled to fill the middle of a `side` px square. */
function packMark(side: number, pitch: number) {
  const { size, path, stroke } = motionConfig.particleMark.shape;
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return [];
  const outline = new Path2D(path);
  probe.lineWidth = stroke ?? 1;
  const inside = (x: number, y: number) => (stroke ? probe.isPointInStroke(outline, x, y) : probe.isPointInPath(outline, x, y, "evenodd"));
  let [left, top, right, bottom] = [size, size, 0, 0];
  for (let y = 0; y <= size; y += size / 128)
    for (let x = 0; x <= size; x += size / 128)
      if (inside(x, y)) [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
  const scale = (side * 0.47) / Math.max(right - left, bottom - top, 1);
  const spots: { x: number; y: number }[] = [];
  const row = (pitch * Math.sqrt(3)) / 2;
  for (let j = 0, y = (side * 3) / 20; y < side; y += row, j++)
    for (let x = j % 2 ? pitch / 2 : 0; x < side; x += pitch)
      if (inside((x - side / 2) / scale + (left + right) / 2, (y - side / 2) / scale + (top + bottom) / 2)) spots.push({ x, y });
  return spots;
}

/** Stretches of the edge where the line and the dots are hollow. `p` counts sides clockwise from the top left: 1.5 is halfway down the right. */
const hollowAt = (p: number) => p % 1 > 0.15 && p % 1 < 0.85 && Math.sin(p * 11 + 2) > 0.3;

function edgeAt(x: number, y: number, side: number) {
  const near = Math.min(x, y, side - x, side - y);
  if (near === y) return x / side;
  if (near === side - x) return 1 + y / side;
  if (near === side - y) return 3 - x / side - 1e-6;
  return 4 - y / side - 1e-6;
}

/** `count` places round the edge of the square, two or three deep in patches and deepest at the corners. */
function packEdge(count: number, side: number, pitch: number) {
  const n = Math.floor(side / pitch);
  const spots: { x: number; y: number; order: number }[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const depth = Math.min(i, j, n - 1 - i, n - 1 - j);
      if (depth > 6) continue;
      const corner = Math.min(i, n - 1 - i) + Math.min(j, n - 1 - j) < 12 ? 2.6 : 0;
      const patch = 1.5 * Math.sin(i * 0.21 + j * 0.13 + 2) * Math.cos(j * 0.17 - i * 0.09);
      spots.push({ x: (i + 0.5) * (side / n), y: (j + 0.5) * (side / n), order: depth - corner - patch });
    }
  return spots.sort((a, b) => a.order - b.order).slice(0, count);
}

function buildDots(side: number, pitch: number): Dot[] {
  const random = seeded(4);
  const mark = packMark(side, pitch);
  return pairByAngle(packEdge(mark.length, side, pitch), mark, side / 2, side / 2).map(([a, b]) => {
    const across = Math.min(a.x, side - a.x) < Math.min(a.y, side - a.y); // on the left or right edge
    const corner = (Math.min(a.x, side - a.x) + Math.min(a.y, side - a.y)) / pitch;
    // The corners empty last, a few dots at a time.
    const leave = corner < 10 ? 1.5 + random() ** 1.6 * 4.4 : random() < 0.06 ? 2 + random() * 2 : 0.7 + random() * 1.1;
    return {
      x: a.x,
      y: a.y,
      // Set off square to the edge, then bend toward the mark.
      bx: lerp(a.x, b.x, across ? 0.72 : 0.12),
      by: lerp(a.y, b.y, across ? 0.12 : 0.72),
      toX: b.x,
      toY: b.y,
      hollow: [hollowAt(edgeAt(a.x, a.y, side)), Math.sin(((b.x + b.y) / side) * 44 + 2 * Math.sin((b.x / side) * 21)) * Math.sin(((b.x - b.y) / side) * 15 + 0.4) > 0.55],
      r: pitch * (0.47 + 0.09 * random()),
      pop: 0.1 + 0.5 * random(),
      leave,
      travel: 1.1 + random() * 0.7,
    };
  });
}

/** Dots line the edge of a panel, stream inward along thin curved trails and pack into your logo. */
export function MotionParticleMark({ className }: { className?: string }) {
  const cfg = motionConfig.particleMark;
  const { brand } = motionConfig;
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const replay = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let side = 0;
    let pitch = 0;
    let dots: Dot[] = [];
    let t = prefersReducedMotion() ? END : 0;
    let raf = 0;
    let last = 0;
    let visible = false;

    const draw = () => {
      ctx.clearRect(0, 0, side, side);
      const line = 1 - clamp01((t - 0.35) / 0.4);
      if (line > 0) {
        ctx.globalAlpha = line;
        const step = 1 / 96;
        for (let p = 0; p < 4 * smoothstep(clamp01(0.25 + t / 0.3)); p += step) {
          const [from, thick] = [(p % 1) * side, pitch * 0.8];
          const [far, len] = [side - thick * 1.3, step * side + 0.5];
          ctx.fillStyle = hollowAt(p) ? cfg.colors.dot : cfg.colors.ink;
          if (p < 1) ctx.fillRect(from, thick * 0.3, len, thick);
          else if (p < 2) ctx.fillRect(far, from, thick, len);
          else if (p < 3) ctx.fillRect(side - from - len, far, len, thick);
          else ctx.fillRect(thick * 0.3, side - from - len, thick, len);
        }
      }
      ctx.strokeStyle = cfg.colors.ink;
      const now = dots.map((d) => {
        const k = smoothstep(clamp01((t - d.leave) / d.travel));
        // The path up to here is itself a curve that bends at (mx, my).
        const mx = lerp(d.x, d.bx, k);
        const my = lerp(d.y, d.by, k);
        return { d, k, mx, my, x: lerp(mx, lerp(d.bx, d.toX, k), k), y: lerp(my, lerp(d.by, d.toY, k), k) };
      });
      ctx.lineWidth = 0.7;
      for (const { d, k, mx, my, x, y } of now) {
        const fade = 1 - clamp01((t - d.leave - d.travel - 0.2) / FADE);
        if (!k || !fade) continue;
        ctx.globalAlpha = 0.5 * fade;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.quadraticCurveTo(mx, my, x, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (const { d, k, x, y } of now) {
        const r = d.r * smoothstep(clamp01((t - d.pop) / 0.2));
        if (!r) continue;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        const hollow = d.hollow[k < 0.5 ? 0 : 1];
        ctx.fillStyle = hollow ? cfg.colors.dot : cfg.colors.ink;
        ctx.strokeStyle = hollow ? cfg.colors.ink : cfg.colors.panel; // a hairline keeps packed dots apart
        ctx.fill();
        ctx.stroke();
      }
    };
    const tick = (at: number) => {
      t += Math.min(0.05, (at - last) / 1000);
      last = at;
      draw();
      raf = t < END ? requestAnimationFrame(tick) : 0;
    };
    const play = () => {
      if (raf || !visible || t >= END) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    replay.current = () => {
      if (prefersReducedMotion()) return;
      t = 0;
      play();
    };

    const ro = new ResizeObserver(() => {
      if (!el.clientWidth || el.clientWidth === side) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      side = el.clientWidth;
      pitch = side / ACROSS;
      el.width = el.height = Math.round(side * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = buildDots(side, pitch);
      draw();
    });
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting;
        if (visible) return play();
        cancelAnimationFrame(raf);
        raf = 0;
      },
      { threshold: 0.3 },
    );
    ro.observe(el);
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [cfg]);

  return (
    <section className={cn("mo-pm", className)} style={{ "--mo-pm-ink": cfg.colors.ink, "--mo-pm-panel": cfg.colors.panel } as React.CSSProperties}>
      <div className="mo-pm-sheet">
        <div className="mo-pm-panel">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="mo-pm-bar">
            <span className="inline-flex items-center gap-2 font-medium">
              {brand.logoSrc ? <img src={brand.logoSrc} alt="" width={20} height={20} className="object-contain" /> : <HeiGinMark size={20} />}
              {brand.name}
            </span>
            <button type="button" onClick={() => replay.current()}>
              [ {cfg.replay} ]
            </button>
          </div>
        </div>
        <div className="mo-pm-copy">
          <h2>{cfg.title}</h2>
          <p>{cfg.text}</p>
          <dl>
            {cfg.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {cfg.squares.map(([x, y, solid], i) => (
          <i key={i} className={cn("mo-pm-square", y > 62 && "max-sm:hidden")} data-solid={solid} style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true" />
        ))}
      </div>
    </section>
  );
}
