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
const colours = ["iris", "orchid", "apricot", "sky", "paper"];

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
  const max = data.reduce((peak, point) => Math.max(peak, point.value), 0);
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
  const path = data.map((_, i) => {
    if (!i) return "M" + x(i) + "," + y(i);
    const mid = (x(i - 1) + x(i)) / 2;
    return "C" + mid + "," + y(i - 1) + " " + mid + "," + y(i) + " " + x(i) + "," + y(i);
  }).join(" ");
  const ticks = Array.from({ length: Math.min(5, count) }, (_, i) =>
    Math.round(i * (count - 1) / Math.min(4, Math.max(count - 1, 1))));
  const polygon = (r?: number) => data.map((_, i) => radialPoint(i / count, 137 * (r ?? ratio(i))).join(",")).join(" ");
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
        aria-valuetext={current.label + ", " + formatValue(current.value)}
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
            <linearGradient id={id + "spectrum"} x1="0" y1="0" x2=".2" y2="1" gradientUnits="objectBoundingBox">
              {["sky", "paper", "apricot", "orchid", "iris", "info"].map((colour, i) =>
                <stop key={i} offset={i / 5} stopColor={"var(--hg-color-" + colour + ")"} />)}
            </linearGradient>
            <pattern id={id + "dots"} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1.32" fill="white" />
              <circle cx="4.5" cy="4.5" r="1.32" fill="white" />
            </pattern>
            <mask id={id + "screen"} maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="300"><rect width={width} height={height} fill={url("dots")} /></mask>
            <g id={id + "shape"} fill={url("spectrum")}>
              {bar && data.map((_, i) =>
                <rect key={i} x={x(i) - width * .39 / count} y={y(i)} width={width * .78 / count} height={height - y(i)} rx="6" />)}
              {variant === "radar" && <polygon points={polygon()} stroke="var(--hg-color-sky)" strokeWidth="3" />}
              {variant === "pie" && data.map((_, i) => (
                <circle key={i} r="68" cx="360" cy="150" pathLength="100" fill="none" strokeWidth="136"
                  transform="rotate(-90 360 150)" stroke={"var(--hg-color-" + colours[i % colours.length] + ")"}
                  strokeDasharray={100 * data[i]!.value / total + " 100"} strokeDashoffset={-100 * slices[i]!} />
              ))}
              {!bar && !radial && (count === 1 ? <circle cx={x(0)} cy={y(0)} r="6" /> : <>
                {variant === "area" && <path d={path + " V300 H0 Z"} />}
                <path d={path} fill="none" stroke={variant === "line" ? url("spectrum") : "var(--hg-color-sky)"} strokeWidth="4" />
              </>)}
            </g>
          </defs>
          {variant === "radar" && [.25, .5, .75, 1].map((r) =>
            <polygon key={r} points={polygon(r)} stroke="var(--hg-color-border)" fill="none" />)}
          {!radial && [25, 115, 205, 299].map((h) =>
            <path key={h} d={"M0 " + h + "h720"} stroke="var(--hg-color-border)" strokeDasharray="2 5" />)}
          <g className={styles.reveal}>
            <use href={"#" + id + "shape"} className={styles.glow} />
            <use href={"#" + id + "shape"} mask={url("screen")} />
            <use href={"#" + id + "shape"} className={styles.sweep} />
          </g>
          {active && !radial && <line x1={x(index)} x2={x(index)} y2={height} stroke="currentColor" />}
          {active && radial && <circle r="6" fill="var(--hg-color-night)" stroke="currentColor" strokeWidth="3"
            transform={"translate(" + (variant === "pie"
              ? radialPoint((slices[index]! + slices[index + 1]!) / 2, 98)
              : radialPoint(index / count, ratio(index) * 137)).join(" ") + ")"} />}
        </svg>
        {active && <span className={styles.tip}>{current.label} · {formatValue(current.value)}</span>}
      </div>
      <div className={styles.axis} aria-hidden="true">
        {(radial ? data.map((_, i) => i) : ticks).map((i) => (
          <span key={i} style={radial ? undefined : { left: x(i) / width * 100 + "%" }}>
            {variant === "pie" && <i style={{ background: "var(--hg-color-" + colours[i % colours.length] + ")" }} />}
            {data[i]!.label}
          </span>
        ))}
      </div>
      <VisuallyHidden>{data.map(({ label, value }) => label + " " + formatValue(value)).join(", ")}</VisuallyHidden>
    </Card>
  );
});
