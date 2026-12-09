"use client";

import * as React from "react";
import { Check, GitBranch, Hammer, Package, Rocket, Settings, X } from "lucide-react";
import { cn } from "../../lib/cn";
import styles from "./deploy-status-card.module.css";

export type DeployStepStatus = "pending" | "active" | "completed" | "failed";
export type DeployStepTone = "cyan" | "indigo" | "pink" | "amber" | "emerald" | "danger" | "neutral";

export interface DeployStep {
  id: string;
  /** Short phase title, e.g. `"Initializing"`, `"Building"`, `"Deploying"`. */
  label: string;
  status: DeployStepStatus;
  /** Accent colour for the dot-matrix wave, glow and spinner ring. */
  tone?: DeployStepTone;
  /** Progress from `0` to `1` while the step is active (or frozen position when failed). */
  progress?: number;
  /** Elapsed time string, e.g. `"2.4s"` or `"1s"`. */
  duration?: string;
  /** Monospace timestamp prefix for the terminal log line, e.g. `"11:34:35.352"`. */
  timestamp?: string;
  /** Single-line terminal build message for this phase. */
  log?: string;
  /** Optional 14px icon. Falls back to a built-in icon matched to common deployment phases. */
  icon?: React.ReactNode;
}

export interface DeployStatusCardProps extends React.HTMLAttributes<HTMLElement> {
  /** Ordered pipeline steps. Completed steps stack above the active card; pending steps peek below. */
  steps: readonly DeployStep[];
  /** Title shown once every step completes. Default `"Deployed"`. */
  completedTitle?: string;
  /** Total duration shown in the Deployed header, e.g. `"15s"`. */
  completedDuration?: string;
  /** Timestamp shown in the Deployed log line. */
  completedTimestamp?: string;
  /** Final log message shown in the Deployed card, e.g. `"Ready in 15s"`. */
  completedLog?: string;
  /** Maximum number of completed ancestor strips (or pending depth layers) visible in the stack. Default `3`. */
  maxStacked?: number;
  /** Accessible name for the deployment status region. Default `"Deployment status"`. */
  label?: string;
}

type RGB = readonly [number, number, number];

const TONE_RGB: Record<DeployStepTone, RGB> = {
  cyan: [56, 189, 248],
  indigo: [129, 140, 248],
  pink: [244, 114, 182],
  amber: [251, 191, 36],
  emerald: [52, 211, 153],
  danger: [239, 68, 68],
  neutral: [212, 212, 216],
};

function defaultToneFor(index: number, status: DeployStepStatus): DeployStepTone {
  if (status === "failed") return "danger";
  const order: DeployStepTone[] = ["cyan", "indigo", "pink", "amber", "emerald"];
  return order[index % order.length] ?? "cyan";
}

function defaultIconFor(id: string, label: string): React.ReactNode {
  const key = `${id} ${label}`.toLowerCase();
  if (key.includes("clone") || key.includes("git")) return <GitBranch size={14} aria-hidden="true" />;
  if (key.includes("install") || key.includes("package") || key.includes("dep")) return <Package size={14} aria-hidden="true" />;
  if (key.includes("build") || key.includes("compile")) return <Hammer size={14} aria-hidden="true" />;
  if (key.includes("deploy") || key.includes("publish") || key.includes("upload")) return <Rocket size={14} aria-hidden="true" />;
  return <Settings size={14} aria-hidden="true" />;
}

/** Deterministic 0–1 hash for LED dot-matrix ambient flicker and failure glitch scatter. */
export function matrixNoise(col: number, row: number, tick: number): number {
  let h = Math.imul(col, 374761393) + Math.imul(row, 668265263) + Math.imul(tick, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function DotMatrixBar({
  progress,
  rgb,
  failed,
}: {
  progress: number;
  rgb: RGB;
  failed: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const liveRef = React.useRef({ progress, rgb, failed });
  React.useEffect(() => {
    liveRef.current = { progress, rgb, failed };
  }, [progress, rgb, failed]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.("2d") ?? null;
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let width = 0;
    let height = 0;
    let shownProgress = liveRef.current.progress;
    let clock = 0;
    let last = 0;
    let raf = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(0, rect.width);
      height = Math.max(0, rect.height);
      const cw = Math.max(1, Math.round(width * dpr));
      const ch = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
    };

    const draw = (dt: number) => {
      if (width < 4 || height < 4) return;
      const { progress: target, rgb: accent, failed: isFailed } = liveRef.current;
      const clampedTarget = Math.min(1, Math.max(0.02, target));
      shownProgress = reduce || dt <= 0 ? clampedTarget : shownProgress + (clampedTarget - shownProgress) * Math.min(1, dt * 7);
      if (!reduce && !isFailed && dt > 0) clock += dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const pitch = 4;
      const dot = 2;
      const padX = 6;
      const padY = 5;
      const cols = Math.max(8, Math.floor((width - padX * 2) / pitch));
      const rows = Math.max(4, Math.floor((height - padY * 2) / pitch));
      const startX = (width - (cols - 1) * pitch - dot) / 2;
      const startY = (height - (rows - 1) * pitch - dot) / 2;
      const fillCols = Math.max(1, Math.round(shownProgress * cols));
      const tick = reduce ? 0 : Math.floor(clock * 8);
      const midRow = (rows - 1) / 2;

      for (let r = 0; r < rows; r++) {
        const y = startY + r * pitch;
        const rowDist = Math.abs(r - midRow);
        for (let c = 0; c < cols; c++) {
          const x = startX + c * pitch;
          if (c < fillCols) {
            const distFromEdge = fillCols - 1 - c;
            if (isFailed) {
              // Shattered static crimson glitch dots on failed builds
              const n = matrixNoise(c, r, 7);
              const edgeBoost = distFromEdge <= 1 ? 0.35 : 0;
              const alpha = n > 0.24 ? Math.min(1, 0.25 + n * 0.72 + edgeBoost) : 0.1;
              ctx.fillStyle = `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${alpha.toFixed(3)})`;
            } else {
              // Animated diagonal/chevron lattice wave + bright leading-edge beam
              const wave = Math.sin((c - rowDist * 1.15) * 0.55 - clock * 6.4);
              const lattice = 0.5 + 0.5 * wave;
              const edgeGlow = distFromEdge === 0 ? 1 : distFromEdge === 1 ? 0.65 : distFromEdge === 2 ? 0.32 : 0;
              const sparkle = matrixNoise(c, r, tick) > 0.9 ? 0.24 : 0;
              const intensity = Math.min(1, 0.22 + lattice * 0.66 + edgeGlow * 0.55 + sparkle);
              const hot = edgeGlow * 0.6;
              const rr = Math.round(accent[0] + (255 - accent[0]) * hot);
              const gg = Math.round(accent[1] + (255 - accent[1]) * hot);
              const bb = Math.round(accent[2] + (255 - accent[2]) * hot);
              ctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${intensity.toFixed(3)})`;
            }
          } else {
            // Unfilled dark slate dot grid with subtle ambient shimmer
            const n = matrixNoise(c, r, Math.floor(tick / 2));
            const alpha = n > 0.94 ? 0.28 : 0.13;
            ctx.fillStyle = `rgba(161, 161, 170, ${alpha})`;
          }
          ctx.fillRect(x, y, dot, dot);
        }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.06, (now - last) / 1000) : 1 / 60;
      last = now;
      draw(dt);
      if (!reduce && !liveRef.current.failed && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    const start = () => {
      if (reduce || liveRef.current.failed) {
        draw(0);
        return;
      }
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    draw(0);

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => (resize(), draw(0))) : null;
    ro?.observe(canvas);
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = !!entry?.isIntersecting;
            if (visible) start();
          })
        : null;
    io?.observe(canvas);
    const onVis = () => {
      if (!document.hidden) start();
    };
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [failed, rgb]);

  return <canvas ref={canvasRef} className={styles.canvas} data-deploy-matrix="" aria-hidden="true" />;
}

/**
 * Stacked dark terminal deployment status card with an animated LED dot-matrix progress well,
 * monospace build log line, depth-layered ancestor cards and a completion duration summary.
 * Pauses off screen and paints a static dot-matrix bar under reduced motion.
 */
export const DeployStatusCard = React.forwardRef<HTMLElement, DeployStatusCardProps>(function DeployStatusCard(
  {
    steps,
    completedTitle = "Deployed",
    completedDuration,
    completedTimestamp,
    completedLog,
    maxStacked = 3,
    label = "Deployment status",
    className,
    style,
    ...props
  },
  ref,
) {
  const failedIndex = steps.findIndex((s) => s.status === "failed");
  const activeIndex = steps.findIndex((s) => s.status === "active");
  const allCompleted = steps.length > 0 && steps.every((s) => s.status === "completed");

  const foregroundIndex =
    failedIndex >= 0 ? failedIndex : activeIndex >= 0 ? activeIndex : allCompleted ? steps.length : Math.max(0, steps.findIndex((s) => s.status === "pending"));
  const foregroundStep = !allCompleted ? steps[foregroundIndex] : undefined;

  const completedAncestors = allCompleted
    ? steps.slice(Math.max(0, steps.length - maxStacked))
    : steps.slice(0, Math.max(0, foregroundIndex)).filter((s) => s.status === "completed").slice(-maxStacked);

  const pendingBelow = allCompleted
    ? 0
    : Math.min(maxStacked, steps.slice(foregroundIndex + 1).filter((s) => s.status === "pending").length);

  const isFailed = foregroundStep?.status === "failed";
  const tone: DeployStepTone = allCompleted
    ? "neutral"
    : (foregroundStep?.tone ?? defaultToneFor(foregroundIndex, foregroundStep?.status ?? "active"));
  const rgb = TONE_RGB[tone];
  const progress = foregroundStep?.progress ?? (foregroundStep?.status === "pending" ? 0.06 : 0.45);
  const progressPct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  const cardStyle: React.CSSProperties = {
    ["--dsc-phase-accent" as string]: `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`,
    ["--dsc-phase-glow" as string]: `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]} / ${isFailed ? "0.18" : allCompleted ? "0.04" : "0.11"})`,
    ...style,
  };

  const liveAnnouncement = allCompleted
    ? `${completedTitle}${completedDuration ? ` in ${completedDuration}` : ""}`
    : foregroundStep
      ? `${foregroundStep.label}: ${isFailed ? "failed" : foregroundStep.status}`
      : "";

  return (
    <section
      ref={ref}
      aria-label={label}
      className={cn(styles.root, className)}
      data-status={allCompleted ? "completed" : (foregroundStep?.status ?? "pending")}
      {...props}
    >
      <div className={styles.deck}>
        {completedAncestors.length > 0 && (
          <ol className={styles.ancestors} aria-label="Completed steps">
            {completedAncestors.map((step, i) => {
              const depth = completedAncestors.length - i; // 1 = closest to active card
              const shrink = depth * 14;
              const opacity = Math.max(0.38, 1 - depth * 0.18);
              return (
                <li
                  key={step.id}
                  className={styles.ancestor}
                  style={{ width: `calc(100% - ${shrink}px)`, opacity }}
                >
                  <span className={styles.ancestorLeft}>
                    <span className={styles.ancestorIcon}>{step.icon ?? defaultIconFor(step.id, step.label)}</span>
                    <span className={styles.ancestorLabel}>{step.label}</span>
                  </span>
                  {step.duration && <span className={styles.ancestorDuration}>{step.duration}</span>}
                </li>
              );
            })}
          </ol>
        )}

        <div className={styles.card} style={cardStyle} data-failed={isFailed || undefined} data-completed={allCompleted || undefined}>
          <div className={styles.header}>
            <div className={styles.titleGroup}>
              {allCompleted ? (
                <span className={styles.doneBadge} aria-hidden="true">
                  <Check size={11} strokeWidth={3} />
                </span>
              ) : (
                <span className={styles.phaseIcon}>
                  {foregroundStep?.icon ?? defaultIconFor(foregroundStep?.id ?? "", foregroundStep?.label ?? "")}
                </span>
              )}
              <h3 className={styles.title}>{allCompleted ? completedTitle : (foregroundStep?.label ?? "Queued")}</h3>
            </div>
            <div className={styles.meta}>
              <span className={styles.timer}>
                {allCompleted ? (completedDuration ?? "") : (foregroundStep?.duration ?? "")}
              </span>
              {!allCompleted && (isFailed ? (
                <span className={styles.failMark} aria-hidden="true">
                  <X size={13} strokeWidth={2.4} />
                </span>
              ) : (
                <span className={styles.ring} aria-hidden="true" />
              ))}
            </div>
          </div>

          {allCompleted ? (
            <ul className={styles.summaryRow} aria-label="Step durations">
              {steps.map((s) => (
                <li key={s.id} className={styles.summaryPill}>
                  <span>{s.label}</span>
                  {s.duration && <span className={styles.summaryPillTime}>{s.duration}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <div
              className={styles.well}
              role="progressbar"
              aria-label={foregroundStep?.label ?? "Progress"}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-valuetext={isFailed ? `${foregroundStep?.label ?? "Step"} failed` : `${foregroundStep?.label ?? "Step"} ${progressPct}%`}
            >
              <DotMatrixBar progress={progress} rgb={rgb} failed={isFailed} />
            </div>
          )}

          <p className={styles.logRow}>
            {(allCompleted ? completedTimestamp : foregroundStep?.timestamp) && (
              <span className={styles.logTime}>{allCompleted ? completedTimestamp : foregroundStep?.timestamp}</span>
            )}
            <span className={styles.logText}>
              {allCompleted
                ? (completedLog ?? `Ready${completedDuration ? ` in ${completedDuration}` : ""}`)
                : (foregroundStep?.log ?? "Waiting for worker…")}
            </span>
          </p>
        </div>

        {pendingBelow > 0 && (
          <div className={styles.upcoming} aria-hidden="true">
            {Array.from({ length: pendingBelow }).map((_, i) => (
              <div
                key={i}
                className={styles.upcomingLayer}
                style={{
                  width: `calc(100% - ${(i + 1) * 16}px)`,
                  opacity: Math.max(0.28, 0.72 - i * 0.22),
                }}
              />
            ))}
          </div>
        )}
      </div>

      <span className={styles.srOnly} role="status" aria-live="polite">
        {liveAnnouncement}
      </span>
    </section>
  );
});
