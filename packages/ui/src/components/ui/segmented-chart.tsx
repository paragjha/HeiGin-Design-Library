"use client";

import * as React from "react";
import { RotateCw } from "lucide-react";
import { cn } from "../../lib/cn";
import styles from "./segmented-chart.module.css";

export interface SegmentedChartPoint {
  /** Short bottom-pill label, e.g. `"Jan 25"`. */
  shortLabel: string;
  /** Full tooltip header date, e.g. `"Thu, Jan 25"`. */
  label: string;
  /** Numeric values keyed by each series `id`. */
  values: Record<string, number>;
  /** Optional milestone annotation pinned to this point, e.g. `"Pricing change"`. */
  event?: string;
}

export interface SegmentedChartSeries {
  id: string;
  /** Lowercase series label shown in the tooltip, e.g. `"revenue"`, `"costs"`. */
  label: string;
  /** Stroke and glow colour (hex, rgb or CSS colour). */
  color: string;
}

export interface SegmentedChartSelection {
  startIndex: number;
  endIndex: number;
  startLabel: string;
  endLabel: string;
  /** Percentage change of the primary series across the selected range. */
  deltaPercent: number;
}

export interface SegmentedChartProps extends React.HTMLAttributes<HTMLElement> {
  /** Ordered time-series data points. */
  data: readonly SegmentedChartPoint[];
  /** Series definitions to plot. The first series drives the range-selection percentage delta. */
  series: readonly SegmentedChartSeries[];
  /** Plot SVG height in CSS pixels. Default `220`. */
  height?: number;
  /** Formats numeric values inside the tooltip. Defaults to locale-grouped integers. */
  formatValue?: (value: number, seriesId: string) => string;
  /** Optional controls placed at the top-right of the chart card (e.g. Docs / Open in Studio). */
  actions?: React.ReactNode;
  /** Called whenever a drag or keyboard selection changes or clears (`null`). */
  onSelectionChange?: (selection: SegmentedChartSelection | null) => void;
  /** Accessible name for the chart region. Default `"Segmented time-series chart"`. */
  label?: string;
}

const VIEW_W = 680;
const PAD_X = 28;
const PAD_TOP = 38;
const PAD_BOTTOM = 38;

/** Builds a smooth Catmull-Rom cubic Bezier SVG path through `(x, y)` coordinates. */
export function buildSplinePath(points: ReadonlyArray<{ x: number; y: number }>, tension = 0.2): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0]!.x.toFixed(1)} ${points[0]!.y.toFixed(1)}`;
  let d = `M ${points[0]!.x.toFixed(1)} ${points[0]!.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(points.length - 1, i + 2)]!;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Computes percentage delta between two values, guarded against division by zero. */
export function computeDeltaPercent(startValue: number, endValue: number): number {
  if (startValue === 0) return endValue === 0 ? 0 : 100;
  return ((endValue - startValue) / Math.abs(startValue)) * 100;
}

const defaultFormat = (value: number) => Math.round(value).toLocaleString("en-US");

/**
 * Minimal dark time-series chart with glowing smooth spline curves, diamond-capped milestone lines,
 * hover scrubbing with a bottom date pill, and sharp-cornered drag range selection that computes
 * live percentage deltas. Supports keyboard navigation and reduced motion.
 */
export const SegmentedChart = React.forwardRef<HTMLElement, SegmentedChartProps>(function SegmentedChart(
  {
    data,
    series,
    height = 220,
    formatValue = defaultFormat,
    actions,
    onSelectionChange,
    label = "Segmented time-series chart",
    className,
    ...props
  },
  ref,
) {
  const uid = React.useId().replace(/:/g, "");
  const plotRef = React.useRef<HTMLDivElement>(null);
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);
  const [dragAnchor, setDragAnchor] = React.useState<number | null>(null);
  const [selection, setSelection] = React.useState<[number, number] | null>(null);
  const [replayKey, setReplayKey] = React.useState(0);

  const count = data.length;
  const plotW = VIEW_W - PAD_X * 2;
  const plotH = Math.max(80, height - PAD_TOP - PAD_BOTTOM);

  const { minVal, maxVal } = React.useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const pt of data) {
      for (const s of series) {
        const v = pt.values[s.id];
        if (typeof v === "number" && Number.isFinite(v)) {
          if (v < min) min = v;
          if (v > max) max = v;
        }
      }
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) return { minVal: 0, maxVal: 100 };
    const pad = Math.max(1, (max - min) * 0.16);
    return { minVal: Math.max(0, min - pad), maxVal: max + pad };
  }, [data, series]);

  const xFor = React.useCallback(
    (index: number) => (count <= 1 ? VIEW_W / 2 : PAD_X + (index / (count - 1)) * plotW),
    [count, plotW],
  );

  const yFor = React.useCallback(
    (value: number) => {
      const span = Math.max(1e-6, maxVal - minVal);
      const t = (value - minVal) / span;
      return PAD_TOP + (1 - t) * plotH;
    },
    [minVal, maxVal, plotH],
  );

  const geometries = React.useMemo(() => {
    const baseline = PAD_TOP + plotH + 14;
    return series.map((s) => {
      const pts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.values[s.id] ?? 0) }));
      const line = buildSplinePath(pts);
      const first = pts[0];
      const last = pts[pts.length - 1];
      const area =
        line && first && last
          ? `${line} L ${last.x.toFixed(1)} ${baseline.toFixed(1)} L ${first.x.toFixed(1)} ${baseline.toFixed(1)} Z`
          : "";
      return { series: s, pts, line, area };
    });
  }, [data, series, xFor, yFor, plotH]);

  const milestones = React.useMemo(
    () =>
      data
        .map((pt, index) => (pt.event ? { index, label: pt.event, x: xFor(index) } : null))
        .filter((m): m is { index: number; label: string; x: number } => m !== null),
    [data, xFor],
  );

  const emitSelection = React.useCallback(
    (range: [number, number] | null) => {
      if (!range || !series[0]) {
        onSelectionChange?.(null);
        return;
      }
      const [lo, hi] = range[0] <= range[1] ? range : [range[1], range[0]];
      const startPt = data[lo];
      const endPt = data[hi];
      if (!startPt || !endPt) return;
      const primaryId = series[0].id;
      const deltaPercent = computeDeltaPercent(startPt.values[primaryId] ?? 0, endPt.values[primaryId] ?? 0);
      onSelectionChange?.({
        startIndex: lo,
        endIndex: hi,
        startLabel: startPt.label,
        endLabel: endPt.label,
        deltaPercent,
      });
    },
    [data, series, onSelectionChange],
  );

  const indexFromClientX = (clientX: number): number => {
    const el = plotRef.current;
    if (!el || count <= 1) return 0;
    const rect = el.getBoundingClientRect();
    const relX = ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W;
    const t = Math.min(1, Math.max(0, (relX - PAD_X) / plotW));
    return Math.round(t * (count - 1));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || count < 2) return;
    const idx = indexFromClientX(e.clientX);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragAnchor(idx);
    setHoverIdx(idx);
    setSelection(null);
    emitSelection(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (count === 0) return;
    const idx = indexFromClientX(e.clientX);
    setHoverIdx(idx);
    if (dragAnchor !== null && idx !== dragAnchor) {
      const next: [number, number] = [Math.min(dragAnchor, idx), Math.max(dragAnchor, idx)];
      setSelection(next);
      emitSelection(next);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragAnchor === null) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragAnchor(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;
    if (e.key === "Escape") {
      setSelection(null);
      setHoverIdx(null);
      emitSelection(null);
      return;
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const cur = hoverIdx ?? 0;
    const next = Math.min(count - 1, Math.max(0, cur + dir));
    setHoverIdx(next);
    if (e.shiftKey) {
      const base = selection ? selection[0] : cur;
      const range: [number, number] = [Math.min(base, next), Math.max(base, next)];
      if (range[0] !== range[1]) {
        setSelection(range);
        emitSelection(range);
      }
    } else if (selection) {
      setSelection(null);
      emitSelection(null);
    }
  };

  const replay = () => {
    setSelection(null);
    setHoverIdx(null);
    setDragAnchor(null);
    emitSelection(null);
    setReplayKey((k) => k + 1);
  };

  const primaryId = series[0]?.id;
  const activeDelta = React.useMemo(() => {
    if (!selection || !primaryId) return null;
    const sPt = data[selection[0]];
    const ePt = data[selection[1]];
    if (!sPt || !ePt) return null;
    return computeDeltaPercent(sPt.values[primaryId] ?? 0, ePt.values[primaryId] ?? 0);
  }, [selection, primaryId, data]);

  const activePoint = hoverIdx !== null && selection === null ? data[hoverIdx] : null;
  const hoverXPct = hoverIdx !== null ? (xFor(hoverIdx) / VIEW_W) * 100 : 0;
  const tooltipOnLeft = hoverXPct > 56;

  const selLeftPct = selection ? (xFor(selection[0]) / VIEW_W) * 100 : 0;
  const selWidthPct = selection ? ((xFor(selection[1]) - xFor(selection[0])) / VIEW_W) * 100 : 0;
  const formattedDelta =
    activeDelta === null ? "" : `${activeDelta > 0 ? "+" : ""}${activeDelta.toFixed(1)}%`;

  return (
    <section ref={ref} aria-label={label} className={cn(styles.root, className)} {...props}>
      <div className={styles.inner}>
        <div className={styles.toolbar}>
          <button type="button" className={styles.replayBtn} aria-label="Replay chart animation" onClick={replay}>
            <RotateCw size={13} aria-hidden="true" />
          </button>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>

        <div
          ref={plotRef}
          className={styles.plot}
          role="region"
          aria-label="Chart plot area. Use Left and Right arrows to inspect points, Shift plus arrows or drag to select a range."
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            if (dragAnchor === null) setHoverIdx(null);
          }}
          onKeyDown={handleKeyDown}
        >
          <svg
            key={replayKey}
            viewBox={`0 0 ${VIEW_W} ${height}`}
            className={styles.svg}
            role="img"
            aria-label={label}
          >
            <defs>
              {/* Soft horizontal fade so curves emerge seamlessly from the dark stage edges */}
              <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="10%" stopColor="white" stopOpacity="1" />
                <stop offset="90%" stopColor="white" stopOpacity="1" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask id={`${uid}-mask`}>
                <rect x="0" y="0" width={VIEW_W} height={height} fill={`url(#${uid}-fade)`} />
              </mask>
              <filter id={`${uid}-glow`} x="-10%" y="-30%" width="120%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              {series.map((s) => (
                <linearGradient key={s.id} id={`${uid}-area-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.24" />
                  <stop offset="82%" stopColor={s.color} stopOpacity="0.02" />
                  <stop offset="100%" stopColor={s.color} stopOpacity="0" />
                </linearGradient>
              ))}
            </defs>

            {/* Vertical dashed milestone lines with diamond caps */}
            {milestones.map((m) => (
              <g key={m.index} aria-hidden="true">
                <line
                  x1={m.x}
                  y1={24}
                  x2={m.x}
                  y2={height - 24}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <polygon
                  points={`${m.x},14 ${m.x + 3.5},17.5 ${m.x},21 ${m.x - 3.5},17.5`}
                  fill="#a1a1aa"
                />
              </g>
            ))}

            {/* Glowing spline curves + vertical area washes */}
            <g mask={`url(#${uid}-mask)`} className={styles.curveReveal}>
              {geometries.map(({ series: s, line, area }) => (
                <g key={s.id}>
                  {area && <path d={area} fill={`url(#${uid}-area-${s.id})`} />}
                  {line && (
                    <path
                      d={line}
                      fill="none"
                      stroke={s.color}
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      filter={`url(#${uid}-glow)`}
                    />
                  )}
                </g>
              ))}
            </g>

            {/* Hover vertical crosshair and glowing curve dots */}
            {activePoint && hoverIdx !== null && (
              <g aria-hidden="true">
                <line
                  x1={xFor(hoverIdx)}
                  y1={20}
                  x2={xFor(hoverIdx)}
                  y2={height - 22}
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1"
                />
                {geometries.map(({ series: s, pts }) => {
                  const pt = pts[hoverIdx];
                  if (!pt) return null;
                  return (
                    <g key={s.id}>
                      <circle cx={pt.x} cy={pt.y} r="7" fill={s.color} fillOpacity="0.22" />
                      <circle cx={pt.x} cy={pt.y} r="3.2" fill={s.color} stroke="#0c0c0f" strokeWidth="1.2" />
                    </g>
                  );
                })}
              </g>
            )}
          </svg>

          {/* Sharp 0px rectangular drag-selection band + centered percentage delta badge */}
          {selection && activeDelta !== null && (
            <div
              className={styles.selectionBand}
              data-testid="chart-selection"
              data-trend={activeDelta < 0 ? "negative" : "positive"}
              style={{ left: `${selLeftPct}%`, width: `${Math.max(0.5, selWidthPct)}%` }}
            >
              <span className={styles.deltaBadge}>{formattedDelta}</span>
            </div>
          )}

          {/* Floating dark hover tooltip */}
          {activePoint && (
            <div
              className={styles.tooltip}
              data-testid="chart-tooltip"
              style={
                tooltipOnLeft
                  ? { right: `${Math.min(82, 100 - hoverXPct + 2)}%` }
                  : { left: `${Math.min(72, hoverXPct + 2)}%` }
              }
            >
              <p className={styles.tooltipDate}>{activePoint.label}</p>
              <div className={styles.tooltipDivider} />
              <ul className={styles.tooltipRows}>
                {series.map((s) => (
                  <li key={s.id} className={styles.tooltipRow}>
                    <span className={styles.tooltipSeries}>
                      <span className={styles.tooltipDot} style={{ background: s.color }} aria-hidden="true" />
                      {s.label}
                    </span>
                    <span className={styles.tooltipVal}>{formatValue(activePoint.values[s.id] ?? 0, s.id)}</span>
                  </li>
                ))}
              </ul>
              {activePoint.event && (
                <>
                  <div className={styles.tooltipDivider} />
                  <div className={styles.tooltipEvent}>
                    <span className={styles.tooltipDiamond} aria-hidden="true" />
                    <span>{activePoint.event}</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Bottom white rounded date scrubber pill */}
          {activePoint && (
            <div className={styles.datePill} style={{ left: `${Math.min(92, Math.max(8, hoverXPct))}%` }}>
              {activePoint.shortLabel}
            </div>
          )}
        </div>
      </div>

      <span className={styles.srOnly} role="status" aria-live="polite">
        {selection && activeDelta !== null
          ? `Selected ${data[selection[0]]?.label} to ${data[selection[1]]?.label}: ${formattedDelta}`
          : activePoint
            ? `${activePoint.label}: ${series.map((s) => `${s.label} ${formatValue(activePoint.values[s.id] ?? 0, s.id)}`).join(", ")}${activePoint.event ? `. Milestone: ${activePoint.event}` : ""}`
            : ""}
      </span>
    </section>
  );
});
