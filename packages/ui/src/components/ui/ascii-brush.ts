// The strokes every AsciiScene is drawn with: easing, noise, and ways to put a cell, a line or a shape on the grid.
import { BAR, FALL, POST, RISE, rand, type Grid, type Rgb } from "./ascii-engine";

export const TAU = Math.PI * 2;
export const WHITE: Rgb = [1, 0.97, 0.9];
export const GOLD: Rgb = [1, 0.74, 0.32];

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const wrap = (v: number) => v - Math.floor(v);
/** Math.hypot, several times faster: scenes ask for it for every cell. */
export const dist = (x: number, y: number) => Math.sqrt(x * x + y * y);

const LATTICE = Float32Array.from({ length: 4096 }, (_, i) => rand(i)); // looked up, because a canopy asks for noise tens of thousands of times a frame

/** Smooth random hills, 0–1. */
export function noise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const k = xi * 57 + yi * 1031;
  const top = LATTICE[k & 4095]! * (1 - u) + LATTICE[(k + 57) & 4095]! * u;
  const bottom = LATTICE[(k + 1031) & 4095]! * (1 - u) + LATTICE[(k + 1088) & 4095]! * u;
  return top * (1 - v) + bottom * v;
}

/** Replaces a cell outright. */
export function put(g: Grid, i: number, rgb: Rgb, own: number, set: number, skin = 0, skinRgb = rgb): void {
  for (let k = 0; k < 3; k++) {
    g.own[i * 3 + k] = rgb[k]! * own;
    g.skin[i * 3 + k] = skinRgb[k]! * skin;
  }
  g.set[i] = set;
}

/** Colours the space behind a cell. */
export function tone(g: Grid, i: number, rgb: Rgb, power: number): void {
  for (let k = 0; k < 3; k++) g.mist[i * 3 + k] = rgb[k]! * power;
}

export function sky(g: Grid, rgb: Rgb): void {
  for (let i = 0; i < g.mist.length; i++) g.mist[i] = rgb[i % 3]!;
}

/** Walks a curve one cell at a time or closer. `at` gives the point for 0–1. */
export function trace(g: Grid, length: number, at: (q: number) => readonly [number, number], paint: (x: number, y: number, q: number) => void): void {
  const n = Math.max(2, Math.ceil(length / g.ux));
  for (let k = 0; k <= n; k++) {
    const [x, y] = at(k / n);
    paint(x, y, k / n);
  }
}

/** The stroke that best follows a direction: | - / or \. */
export const stroke = (dx: number, dy: number) => (Math.abs(dx) > 2.2 * Math.abs(dy) ? BAR : Math.abs(dy) > 2.6 * Math.abs(dx) ? POST : dx * dy > 0 ? FALL : RISE);

export type Point = readonly [number, number];

/** How far a point is from the line between two others. */
export function rod(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const q = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2));
  return dist(ax + (bx - ax) * q - x, ay + (by - ay) * q - y);
}

/** How far inside a shape a point is; negative outside. */
export function within(shape: readonly Point[], x: number, y: number): number {
  let inside = false;
  let near = 9;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i]!;
    const [bx, by] = shape[j]!;
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    near = Math.min(near, rod(x, y, ax, ay, bx, by));
  }
  return inside ? near : -near;
}
