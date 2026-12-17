/**
 * Single-stroke glyphs for OtpInput, drawn in a 40 × 64 box and resampled to the same number of
 * points, so any glyph can morph into any other by moving each point straight to its partner.
 */
export type Point = readonly [number, number];
export type OtpGlyph = "dash" | "check" | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

export const GLYPH_POINTS = 72;

type Seg = Point[];

const line = (...pts: Point[]): Seg => pts;

/** An arc as points, angles in degrees, 0° pointing right and growing clockwise (y down). */
function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Seg {
  const steps = Math.max(8, Math.ceil(Math.abs(to - from) / 6));
  const out: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
}

const join = (...segs: Seg[]): Seg => segs.flat();

const SHAPES: Record<OtpGlyph, Seg> = {
  dash: line([5, 32], [35, 32]),
  check: line([1, 33], [14, 46], [39, 17]),
  "0": arc(20, 32, 16.5, 28.5, -90, 270),
  "1": line([10, 13], [22, 4], [22, 60]),
  "2": join(arc(20, 19, 15, 15, 195, 375), line([33.5, 25], [5, 60], [37, 60])),
  "3": join(arc(19.5, 17, 13.5, 13, 200, 450), arc(19.5, 44, 16, 16, -90, 160)),
  "4": line([29, 60], [29, 4], [4, 43], [38, 43]),
  "5": join(line([34, 4], [9, 4], [7, 29]), arc(20, 42, 17, 18, -138, 150)),
  "6": join(line([31, 4], [9, 37]), arc(20.5, 44, 16, 16, 205, 565)),
  "7": line([4, 4], [37, 4], [14, 60]),
  "8": join(arc(20, 17, 13, 13, 90, 450), arc(20, 45, 16, 15, -90, 270)),
  "9": join(arc(19.5, 20, 16, 16, 25, 385), line([35, 27], [11, 60])),
};

function resample(seg: Seg, n: number): Point[] {
  const lens = [0];
  for (let i = 1; i < seg.length; i++) {
    lens.push(lens[i - 1]! + Math.hypot(seg[i]![0] - seg[i - 1]![0], seg[i]![1] - seg[i - 1]![1]));
  }
  const total = lens[lens.length - 1]!;
  const out: Point[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const d = (total * i) / (n - 1);
    while (j < seg.length - 1 && lens[j]! < d) j++;
    const span = lens[j]! - lens[j - 1]! || 1;
    const t = Math.min(1, Math.max(0, (d - lens[j - 1]!) / span));
    const a = seg[j - 1]!;
    const b = seg[j]!;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

const CACHE = new Map<OtpGlyph, Point[]>();

export function glyphPoints(glyph: OtpGlyph): Point[] {
  let pts = CACHE.get(glyph);
  if (!pts) {
    pts = resample(SHAPES[glyph], GLYPH_POINTS);
    CACHE.set(glyph, pts);
  }
  return pts;
}

export function lerpPoints(a: readonly Point[], b: readonly Point[], t: number): Point[] {
  return a.map((p, i) => [p[0] + (b[i]![0] - p[0]) * t, p[1] + (b[i]![1] - p[1]) * t] as const);
}

export function pathFrom(points: readonly Point[]): string {
  return "M" + points.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L");
}
