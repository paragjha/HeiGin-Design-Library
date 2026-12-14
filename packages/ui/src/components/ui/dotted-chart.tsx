"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import palette from "../../lib/night.module.css";
import { Card } from "./card";
import { VisuallyHidden } from "./visually-hidden";
import styles from "./dotted-chart.module.css";

export type DottedChartVariant = "area" | "line" | "bar" | "pie" | "radar";
export interface DottedChartPoint {
  label: string;
  value: number;
  /** Optional previous period for a second radar plot. */
  previous?: number;
}

export interface DottedChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible metric name. */
  label: string;
  /** Ordered, non-negative observations. Radar needs at least three. */
  data: DottedChartPoint[];
  /** Visual encoding. Defaults to area. */
  variant?: DottedChartVariant;
  /** Formats the selected observation. */
  formatValue?: (value: number) => string;
}

const width = 720;
const height = 300;
const colours = [
  "var(--hg-color-iris)", "hsl(from var(--hg-color-apricot) 50 97% 51%)",
  "color-mix(in srgb, var(--hg-color-iris), var(--hg-color-orchid) 30%)",
  "var(--hg-color-muted)", "var(--hg-color-paper)",
];

function radialPoint(turn: number, radius: number) {
  const angle = 2 * Math.PI * turn;
  return [width / 2 + Math.sin(angle) * radius, height / 2 - Math.cos(angle) * radius] as const;
}

/** Iridescent halftone chart with a luminous entrance sweep and keyboard data inspection. */
export const DottedChart = React.forwardRef<HTMLDivElement, DottedChartProps>(function DottedChart(
  { label, data, variant = "area", formatValue = String, className, ...props }, ref,
) {
  const id = React.useId().replace(/:/g, "");
  const [selected, select] = React.useState<number | null>(null);
  const count = data.length;
  const radial = variant === "pie" || variant === "radar";
  const total = data.reduce((sum, point) => sum + point.value, 0);
  const compare = variant === "radar" && data.every(({ previous }) => Number.isFinite(previous) && previous! >= 0);
  const max = data.reduce((peak, point) => Math.max(peak, point.value, compare ? point.previous! : 0), 0);
  const invalid = !count || data.some(({ value }) => value < 0 || !Number.isFinite(value))
    || (variant === "radar" && count < 3) || (variant === "pie" && !total);
  if (invalid) return <Card ref={ref} className={className} {...props}>{label} · No data</Card>;

  const bar = variant === "bar";
  const x = (i: number) => width * (bar || count === 1 ? (i + .5) / count : i / (count - 1));
  const ratio = (i: number) => data[i]!.value / (max || 1);
  const y = (i: number) => height - 260 * ratio(i);
  const url = (key: string) => "url(#" + id + key + ")";
  const index = Math.min(selected ?? 0, count - 1);
  const current = data[index]!;
  const active = selected !== null;
  // Horizontal tangents at local extrema keep the interpolated line inside the observed range.
  const slope = (i: number) => {
    if (i === 0 || i === count - 1) return 0;
    const a = y(i) - y(i - 1);
    const b = y(i + 1) - y(i);
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  };
  const path = data.map((_, i) => {
    if (!i) return "M0," + y(0);
    const dx = (x(i) - x(i - 1)) / 3;
    return "C" + [x(i - 1) + dx, y(i - 1) + slope(i - 1) / 3, x(i) - dx, y(i) - slope(i) / 3, x(i), y(i)].join(" ");
  }).join(" ");
  const ticks = Array.from({ length: Math.min(5, count) }, (_, i) =>
    Math.round(i * (count - 1) / Math.min(4, Math.max(count - 1, 1))));
  const spoke = (i: number, r: number) => radialPoint(i / count, 110 * r);
  const polygon = (scale: (i: number) => number) => data.map((_, i) => spoke(i, scale(i)).join(",")).join(" ");
  const readout = current.label + ", " + formatValue(current.value) +
    (compare ? ", previously " + formatValue(current.previous!) : "");
  const slices: number[] = [0];
  for (const { value } of data) slices.push(slices[slices.length - 1]! + value / (total || 1));

  function inspect(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const u = (event.clientX - box.left) / box.width;
    const v = (event.clientY - box.top) / box.height;
    if (radial) {
      const turn = (Math.atan2((u - .5) * box.width, (.5 - v) * box.height) / (2 * Math.PI) + 1) % 1;
      select(variant === "pie" ? slices.findIndex((end) => end > turn) - 1 : Math.round(turn * count) % count);
    } else {
      select(Math.max(0, Math.min(count - 1, bar ? Math.floor(u * count) : Math.round(u * (count - 1)))));
    }
  }

  return (
    <Card ref={ref} padding="none" className={cn(palette.night, styles.chart, className)} {...props}>
      <div className={styles.plot} role="slider" aria-label={label} tabIndex={0}
        aria-valuemin={1} aria-valuemax={count} aria-valuenow={index + 1}
        aria-valuetext={readout}
        onFocus={() => select((i) => i ?? 0)} onBlur={() => select(null)}
        onPointerMove={inspect} onPointerDown={inspect}
        onPointerLeave={(e) => { if (!e.currentTarget.matches(":focus-visible")) select(null); }}
        onKeyDown={(e) => {
          const i = index;
          const keys: Record<string, number> = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: count - 1 };
          if (e.key === "Escape") select(null);
          if (Object.hasOwn(keys, e.key)) {
            e.preventDefault();
            select(Math.max(0, Math.min(count - 1, keys[e.key]!)));
          }
        }}>
        <svg key={variant} aria-hidden="true" viewBox={radial ? "210 0 300 300" : "0 0 720 300"} preserveAspectRatio={radial ? "xMidYMid meet" : "none"}>
          <defs>
            <linearGradient id={id + "area"} x2="0" y2="1">
              <stop stopColor="var(--hg-color-iris)" stopOpacity=".18" />
              <stop offset="1" stopColor="var(--hg-color-iris)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={id + "spectrum"} x2={bar ? ".03" : ".18"} y2="1">
              {(bar ? ["sky", "paper", "orchid", "iris", "iris"] : ["sky", "orchid", "info", "apricot", "orchid"]).map((colour, i) =>
                <stop key={i} offset={i / 4} stopColor={"var(--hg-color-" + colour + ")"} />)}
            </linearGradient>
            <linearGradient id={id + "trail"}>
              <stop stopColor="white" stopOpacity="0" />
              <stop offset=".82" stopColor="white" stopOpacity=".24" />
              <stop offset=".94" stopColor="white" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <pattern id={id + "dots"} width="5" height="5" patternUnits="userSpaceOnUse">
              <circle cx="1.25" cy="1.25" r="1.18" fill="white" />
              <circle cx="3.75" cy="3.75" r="1.18" fill="white" />
            </pattern>
            <mask id={id + "screen"} maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="300">
              <rect width={width} height={height} fill={url("dots")} />
            </mask>
            <mask id={id + "front"} maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="300">
              <rect width="248" height="300" fill={url("trail")} className={styles.front} />
            </mask>
            <g id={id + "shape"}>
              {bar && data.map((_, i) =>
                <rect key={i} x={x(i) - width * .4 / count} y={y(i)} width={width * .8 / count} height={height - y(i)} rx="6" />)}
              {variant === "pie" && data.map((point, i) => (
                <circle key={i} r="68" cx="360" cy="150" pathLength="100" fill="none" strokeWidth="136" className={styles.slice}
                  transform="rotate(-90 360 150)" stroke={colours[i % colours.length]}
                  strokeDasharray={100 * point.value / total + " 100"} strokeDashoffset={-100 * slices[i]!} />
              ))}
              {!bar && !radial && (count === 1 ? <circle cx={x(0)} cy={y(0)} r="5" /> : <>
                {variant === "area" && <path d={path + " V300 H0 Z"} stroke="none" />}
                <path d={path} fill="none" />
              </>)}
            </g>
          </defs>
          {!radial && [38, 125, 212, 299].map((h) =>
            <path key={h} d={"M0 " + h + "h720"} stroke="var(--hg-color-border)" opacity=".42" strokeWidth=".6" strokeDasharray="2 4" />)}
          {variant === "radar" ? <>
            {[.2,.4,.6,.8,1].map((r) => <polygon key={r} points={polygon(() => r)}
              stroke="var(--hg-color-border)" opacity=".35" fill="none" />)}
            {data.map((point, i) => {
              const [x, y] = spoke(i, 1.21);
              return <text key={i} x={x} y={y} fontSize="10" textAnchor="middle" fill="var(--hg-color-muted)">{point.label}</text>;
            })}
            {(compare ? [true, false] : [false]).map((prior) => {
              const scale = (i: number) => prior ? data[i]!.previous! / (max || 1) : ratio(i);
              return <g key={String(prior)} className={styles.radar} fill={prior ? colours[0] : colours[1]}>
                <polygon points={polygon(scale)} stroke={prior ? colours[0] : colours[1]} fillOpacity=".13" strokeWidth="1.4" />
                {data.map((_, i) => <circle key={i} cx={spoke(i, scale(i))[0]} cy={spoke(i, scale(i))[1]}
                  r="3" stroke="var(--hg-color-night)" />)}
              </g>;
            })}
          </> : <g className={bar ? styles.bars : radial ? styles.pie : styles.reveal}>
            <use href={"#" + id + "shape"} fill={bar ? colours[0] : url("area")}
              stroke={bar || radial ? "none" : colours[0]} strokeWidth="1.2" />
            <g className={bar || radial ? styles.flash : styles.sweep} mask={bar || radial ? undefined : url("front")}>
              <use href={"#" + id + "shape"} fill={url("spectrum")} stroke={bar ? "none" : "var(--hg-color-sky)"}
                strokeWidth="5" className={styles.glow} />
              <use href={"#" + id + "shape"} fill={url("spectrum")} stroke={bar ? "none" : "var(--hg-color-paper)"}
                strokeWidth="4" mask={url("screen")} />
            </g>
          </g>}
          {active && !radial && <line x1={x(index)} x2={x(index)} y2={height} stroke="currentColor" />}
          {active && radial && <circle r="6" fill="var(--hg-color-night)" stroke="currentColor" strokeWidth="3"
            transform={"translate(" + (variant === "pie"
              ? radialPoint((slices[index]! + slices[index + 1]!) / 2, 98)
              : spoke(index, ratio(index))).join(" ") + ")"} />}
        </svg>
        {active && <span className={styles.tip}>{readout}</span>}
      </div>
      {variant !== "radar" && <div className={styles.axis} aria-hidden="true">
        {(radial || (bar && count <= 10) ? data.map((_, i) => i) : ticks).map((i) => (
          <span key={i} style={radial ? undefined : { left: x(i) / width * 100 + "%" }}>
            {variant === "pie" && <i style={{ background: colours[i % colours.length] }} />}
            {data[i]!.label}
          </span>
        ))}
      </div>}
      <VisuallyHidden>{data.map(({ label, value }) => label + " " + formatValue(value)).join(", ")}</VisuallyHidden>
    </Card>
  );
});
