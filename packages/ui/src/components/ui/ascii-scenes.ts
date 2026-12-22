// The scenes AsciiScene can play; the ones built round a single lamp are in ascii-places. Each is a function of time alone: the same second always paints
// the same cells, so a scene can loop, resize or hold a still without keeping any state. The tree can
// also be told how far along it is, so a job can grow it while the snow keeps its own time.
import { AIR, BALL, BAR, LEAF, PETAL, POST, SNOW, SPARK, UNDER, WATER, area, cellAt, cloud, dot, rand, shine, type AsciiScript, type Grid, type Rgb } from "./ascii-engine";
import { GOLD, TAU, WHITE, clamp, dist, mix, noise, put, sky, smooth, stroke, tone, trace, within, wrap, type Point } from "./ascii-brush";
import { PLACES } from "./ascii-places";

/** Direction i of n, spread evenly over a sphere and seen from the front. */
function spoke(i: number, n: number): [number, number] {
  const z = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(i * 2.39996), r * Math.sin(i * 2.39996)];
}

// ---------------------------------------------------------------- fireworks

const SHELLS: Rgb[] = [
  [1, 0.2, 0.36],
  [0.25, 0.5, 1],
  [0.2, 0.95, 0.6],
  [0.62, 0.35, 1],
  [0.2, 0.8, 0.9],
  [1, 0.6, 0.2],
  [1, 0.36, 0.72],
];
const EMBERS: Rgb[] = [
  [0.95, 0.76, 0.5],
  [0.86, 0.52, 0.28],
  [0.74, 0.74, 0.46],
  [1, 0.93, 0.8],
];

/** A shell climbs over a bridge at night and bursts; the water below lights up as wide, and in the same colours, as the burst. */
function fireworks(g: Grid, t: number): void {
  const CLIMBS = 2.8;
  const SHORE = 0.885;
  const round = Math.floor(t / 11);
  const now = t % 11;
  const age = now - CLIMBS;
  const cx = g.half > 0.75 ? [0, -0.36, 0.32][round % 3]! : 0;
  const cy = 0.425;

  sky(g, [0.007, 0.011, 0.024]);
  for (let i = 0; i < 190 * g.half; i++) dot(g, (rand(i + 0.3) * 2 - 1) * g.half, g.top + rand(i + 0.7) * (SHORE - 0.12 - g.top), [0.8, 0.88, 1], 0.2 + 0.4 * rand(i + 0.9) ** 2 * (1 + 0.5 * Math.sin(t * 1.3 + i)), SPARK);

  if (age < 0) {
    // the shell on its way up: a hair of light that slows and goes out
    const spot = (s: number): [number, number] => [cx - 0.012 + 0.012 * (s / CLIMBS) + 0.003 * Math.sin(s * 2.4), SHORE - (SHORE - cy) * (1 - (1 - clamp(s / CLIMBS)) ** 1.7)];
    const dim = 1 - 0.85 * smooth(-0.55, 0, age);
    for (let k = 0; k < 60; k++) {
      const [x, y] = spot(now - k * 0.0065);
      if (now > k * 0.0065) dot(g, x, y, mix(WHITE, GOLD, k / 60), 1.5 * dim * (1 - k / 60) ** 1.4, k < 4 ? SNOW : POST);
    }
  } else {
    const reach = 0.375 * (1 - Math.exp(-1.35 * (age + 0.03)));
    const sag = 0.0035 * age * age;
    const flash = 1 - age / 0.55;

    // the break: a hard white ball in a dashed cross
    if (flash > 0) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) trace(g, 0.16, (q) => [cx + ax * q * 0.155, cy + ay * q * 0.155], (x, y, q) => Math.floor(q * 24) % 2 && dot(g, x, y, WHITE, Math.min(1.4, flash * (2.6 - q)), ax ? BAR : POST));
      cloud(g, cx, cy, 0.03 + reach * 1.35, [1, 0.93, 0.8], 0.04 * flash);
    }

    // the great sphere: thin spokes, each with a star at its tip, that let go of the core as they fly
    const fade = 1 - smooth(1.8, 2.7, age);
    const core = 0.6 * smooth(0.45, 1.7, age) + 0.3 * smooth(1.6, 2.5, age);
    const ash = mix([1, 0.95, 0.82], [0.82, 0.62, 0.3], smooth(0.2, 1.6, age));
    for (let i = 0; i < 210 && age < 3.6; i++) {
      const [ex, ey] = spoke(i, 210);
      const dx = ex + 0.05 * (rand(i + 0.2) - 0.5);
      const dy = ey + 0.05 * (rand(i + 0.6) - 0.5);
      const flat = Math.min(1, dist(dx, dy)); // spokes pointing at the viewer look short, and sit behind the rest
      const far = reach * (0.84 + 0.16 * rand(i + round) ** 0.6);
      const set = stroke(dx, dy);
      const thin = (0.55 + 0.45 * rand(i + 0.4)) * (0.5 + 0.5 * smooth(0.1, 0.6, age)); // grey at the break, so the ball keeps its texture
      if (fade > 0)
        trace(g, far * flat * (1 - core), (q) => [cx + dx * far * (core + (1 - core) * q), cy + dy * far * (core + (1 - core) * q) + sag * q], (x, y, q) => dot(g, x, y, mix(ash, WHITE, q * 0.6), fade * thin * (0.36 + 0.6 * q) * (0.65 + 0.35 * flat), set));
      const twinkle = 0.7 + 0.6 * rand(i + Math.floor(t * 9));
      const tip = (0.7 + 1.7 * flat ** 2) * twinkle * (1 - smooth(2.6, 3.6, age));
      for (const n of [0, 1]) dot(g, cx + dx * far + n * g.ux, cy + dy * far + sag, WHITE, tip * (n ? 0.6 : 1), SNOW);
    }

    // small coloured shells opening round the core
    for (let j = 0; j < 13; j++) {
      const b = age - 0.5 - j * 0.07;
      if (b < 0 || b > 2.1) continue;
      const a = j * 2.4 + round;
      const d = reach * (0.04 + 0.44 * rand(j + round * 31));
      const colour = SHELLS[(j + round) % SHELLS.length]!;
      const r = 0.05 * (1 - Math.exp(-3.4 * b));
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d + sag;
      const dim = 1 - (b / 2.1) ** 2;
      cloud(g, x, y, r * 1.4, colour, 0.16 * dim);
      for (let i = 0; i < 30; i++) {
        const [dx, dy] = spoke(i, 30);
        const spark = rand(i + j * 40 + Math.floor(t * 8));
        dot(g, x + dx * r, y + dy * r + 0.006 * b * b, spark > 0.9 ? WHITE : colour, dim * (0.7 + 1.1 * spark), BALL);
      }
    }

    // the tips crackle one after another: white stars with their own fine spokes
    for (let i = 0; i < 230; i++) {
      const b = age - 1.65 - rand(i + round * 7) * 3;
      if (b < 0 || b > 0.8) continue;
      const [dx, dy] = spoke(i, 230);
      const d = reach * (0.5 + 0.46 * rand(i + 5));
      const x = cx + dx * d;
      const y = cy + dy * d + sag;
      const k = (1 - b / 0.8) ** 1.2;
      const wide = 0.05 * (0.5 + 0.7 * rand(i + 8)) * (1 - Math.exp(-7 * b));
      cloud(g, x, y, wide * 1.2, [1, 0.9, 0.8], 0.2 * k);
      for (let s = 0; s < 13; s++) {
        const a = s * 2.4 + i;
        const long = wide * (0.4 + 0.6 * rand(s + i * 3));
        trace(g, long, (q) => [x + Math.cos(a) * long * q, y + Math.sin(a) * long * q], (px, py, q) => dot(g, px, py, [1, 0.92, 0.8], (0.95 - 0.35 * q) * k, stroke(Math.cos(a), Math.sin(a))));
      }
      if (b < 0.5) for (const n of [-1, 0, 1]) dot(g, x + n * g.ux, y, WHITE, (n ? 1.5 : 3) * k, SNOW);
    }

    // gold rain: thousands of embers that glitter as they sink
    const rain = smooth(1.5, 2.7, age) * (1 - smooth(4.6, 7.6, age));
    cloud(g, cx, cy + sag, reach * 1.25, [0.7, 0.52, 0.36], 0.15 * rain + 0.12 * fade * smooth(0.2, 1, age));
    if (rain > 0)
      for (let i = 0; i < 4200; i++) {
        const spark = rand(i + Math.floor(t * 10 + rand(i)) * 1.37);
        if (spark < 0.35) continue;
        const [dx, dy] = spoke(i, 4200);
        const d = reach * (0.2 + 0.8 * Math.sqrt(rand(i + 2)));
        const y = cy + dy * d + sag + 0.009 * Math.max(0, age - 2) ** 2 * (0.5 + rand(i + 9));
        const patch = noise(dx * 3 + 5, dy * 3 + round);
        for (let k = 0; k < 1 + 1.4 * rand(i + 6) && y < SHORE - 0.02; k++) dot(g, cx + dx * d, y - k * g.uy, EMBERS[Math.floor(patch * 2.4 + rand(i + 3) * 1.8) % 4]!, rain * (1 - k * 0.2) * spark * (i % 17 ? 1.05 : 2.4), SPARK);
      }
  }

  // what hangs in the sky, added up column by column, is what the water shows
  const edge = Math.min(g.rows, Math.max(0, Math.floor((SHORE - g.top) / g.uy)));
  const seen = new Float32Array((g.cols + 1) * 3); // running totals, so a wide average costs two lookups
  for (let c = 0; c < g.cols; c++)
    for (let k = 0; k < 3; k++) {
      let sum = 0;
      for (let r = 0; r < edge; r++) sum += Math.min(1.5, g.own[(r * g.cols + c) * 3 + k]!) + 2 * Math.max(0, g.mist[(r * g.cols + c) * 3 + k]! - 0.03);
      seen[(c + 1) * 3 + k] = seen[c * 3 + k]! + sum * g.uy;
    }
  const spread = Math.max(1, Math.round(0.03 / g.ux));
  area(g, -g.half, g.half, SHORE, g.base, (_, y, i) => {
    const c = i % g.cols;
    const from = Math.max(0, c - spread);
    const to = Math.min(g.cols, c + spread + 1);
    const depth = clamp((y - SHORE) / 0.13);
    const slide = Math.floor(c / 2 + Math.sin(t * 1.1 + y * 130) * 1.2 + rand(Math.floor(y * 400)) * 9); // dashes a few cells long that slip sideways
    const ripple = rand(slide * 7.3 + Math.floor(y / g.uy) * 71 + Math.floor(t * 4 + g.grain[Math.floor(c / 2)]! * 5) * 0.37);
    const patch = noise(c * g.ux * 9, y * 22 + t * 0.1);
    const lit: [number, number, number] = [0, 0, 0];
    for (let k = 0; k < 3; k++) lit[k] = 1 - Math.exp(-((seen[to * 3 + k]! - seen[from * 3 + k]!) / (to - from)) * 5.5);
    for (let k = 0; k < 3; k++) {
      g.light[i * 3 + k]! += lit[k]! * (1 - depth * 0.45);
      g.mist[i * 3 + k]! += lit[k]! * 0.1 * (1 - depth * 0.5);
    }
    put(g, i, patch > 0.62 ? [0.72, 0.42, 0.28] : [0.45, 0.55, 0.62], ripple > 0.5 ? 0.04 + 0.36 * ripple ** 4 * (1 - depth * 0.55) : 0, ripple > 0.8 ? WATER : BAR);
    for (let k = 0; k < 3; k++) g.skin[i * 3 + k] = ripple > 0.35 ? 0.95 * ripple ** 2 : 0;
  });

  // the far shore: low buildings and thin masts, then a cable-stayed bridge strung with lights
  shine(g, cx, cy, 0.95, WHITE, age > 0 ? Math.exp(-age * 0.8) + 0.4 * smooth(6, 1.5, age) : 0);
  area(g, -g.half, g.half, SHORE - 0.05, SHORE, (x, y, i) => {
    const block = Math.floor(x / 0.017);
    if (SHORE - y < 0.01 + 0.03 * rand(block) ** 2 && g.grain[i]! > 0.55) put(g, i, g.grain[i]! > 0.86 ? [1, 0.75, 0.5] : [0.5, 0.62, 0.7], 0.2 + 0.4 * rand(i + 3), SPARK, 0.25);
  });
  const steel: Rgb = [0.42, 0.62, 0.7];
  const spans = Math.ceil(g.half / 0.68) + 1;
  for (let s = -spans; s < spans; s++) {
    const x = (s + 0.505) * 0.68;
    const head = SHORE - (s % 2 ? 0.108 : 0.094);
    for (let k = -7; k <= 7; k++) trace(g, 0.2, (q) => [x + k * 0.0225 * q, head + 0.004 + Math.abs(k) * 0.003 + (SHORE - 0.008 - Math.abs(k) * 0.003 - head) * q], (px, py, q) => k && Math.floor(q * 50) % 2 && dot(g, px, py, steel, 0.46, SPARK, 0.2));
    for (const side of [-0.0055, 0.0055]) trace(g, 0.2, (q) => [x + side, head + (SHORE - head) * q], (px, py) => dot(g, px, py, [0.66, 0.8, 0.86], 0.6, POST, 0.3));
    dot(g, x, head - 0.004, [1, 0.2, 0.18], 0.9 + 0.4 * Math.sin(t * 2 + s), BALL);
    for (const [at, tall] of [[0.216, 0.09], [0.514, 0.086]] as const) trace(g, 0.2, (q) => [x + at, SHORE - tall * q], (px, py, q) => dot(g, px, py, q > 0.9 ? [1, 0.3, 0.25] : [0.6, 0.72, 0.8], q > 0.5 && Math.floor(q * 40) % 2 ? 0 : 0.6, SPARK, 0.2));
  }
  for (let i = 0; i < (g.half * 2) / 0.0115; i++) {
    const x = i * 0.0115 - g.half;
    dot(g, x, SHORE - 0.008, i % 3 ? [1, 0.93, 0.82] : [0.8, 0.95, 1], 0.45 + 0.55 * rand(i), SNOW, 0.3);
  }
}

// ---------------------------------------------------------------- snowfall

/** How brightly the lamp burns: steady, then a stutter every nine seconds. Two dips, well under three flashes a second. */
export function lampAt(t: number): number {
  const s = t % 9;
  const dip = (from: number, to: number) => smooth(from, from + 0.12, s) * (1 - smooth(to - 0.25, to, s));
  return 1 - 0.93 * Math.max(dip(5, 5.55), dip(5.95, 7.3)) - 0.05 * Math.sin(t * 7) * Math.sin(t * 2.3);
}

/** A street lamp in the snow. Its haze, the wires, the post and every flake that drifts past are only as bright as the lamp. */
function snowfall(g: Grid, t: number): void {
  const lamp = lampAt(t);
  const warm = smooth(0.55, 1, lamp - 0.7 * smooth(6.9, 7.3, t % 9) * (1 - smooth(7.6, 9, t % 9))); // it comes back cold, then warms
  const lx = -0.088;
  const ly = 0.4;
  const grey: Rgb = [0.84, 0.86, 0.88];
  const glare = mix([0.89, 0.93, 0.92], [1, 0.95, 0.88], warm);

  area(g, lx - 0.26, lx + 0.26, ly - 0.17, ly + 0.3, (_, __, i) => put(g, i, grey, 0, AIR, 0.36 + 0.1 * g.grain[i]!)); // the air itself
  shine(g, lx, ly + 0.07, 0.25, glare, lamp * 0.95);
  shine(g, lx, ly, 0.95, glare, lamp * 0.36);

  // a line drawn in type: each column takes the character that sits closest to it
  const line = (length: number, at: (q: number) => readonly [number, number], own: number) =>
    trace(g, length, at, (x, y, q) => {
      const [nx, ny] = at(Math.min(1, q + 0.01));
      const [px, py] = at(Math.max(0, q - 0.01));
      const set = stroke(nx - px, (ny - py) * 0.8);
      dot(g, x, y, grey, own * 0.76, set === BAR && wrap((y - g.top) / g.uy) > 0.6 ? UNDER : set, 0.62);
    });

  // wires, sagging across the street and into the bracket on the post
  const w = g.half;
  const sag = (x0: number, y0: number, x1: number, y1: number, drop: number, own: number) => line(x1 - x0 + drop, (q) => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + drop * 4 * q * (1 - q) + 0.0015 * Math.sin(t * 0.7 + q * 5)], own);
  sag(-w, 0.45 - (w - 0.46) * 0.35, 0.33, 0.672, 0.075, 0.95);
  sag(-w, 0.682, 0.3, 0.552, 0.035, 1.1);
  sag(-w, 0.752, 0.34, 0.74, 0.066, 0.5);
  sag(-w, 0.265, lx - 0.07, 0.25, 0.006, 0.5);
  sag(0.38, 0.515, w, 0.48 - (w - 0.46) * 0.2, 0.012, 0.95);
  sag(0.4, 0.682, w, 0.69, 0.004, 0.5);
  sag(-w, 0.03, 0.27, 0.15, 0.02, 0.4);

  // the post: a bundle of uprights, leaning a little, with cross-arms and two brackets
  const post = (y: number) => 0.263 + 0.085 * y;
  const long = g.base - g.top;
  for (const [dx, own] of [[0, 0.75], [0.011, 0.1], [0.022, 0.16], [0.033, 0.08], [0.046, 0.24]] as const) line(long, (q) => [post(g.top + long * q) + dx, g.top + long * q], own);
  for (const [y, x0, x1, own] of [[0.112, 0.02, 0.27, 0.3], [0.176, 0.1, w, 0.7], [0.196, 0.24, w, 0.5], [0.455, 0.295, 0.37, 0.5], [0.548, 0.29, 0.385, 1], [0.566, 0.3, 0.385, 0.8]] as const) line(x1 - x0, (q) => [x0 + (x1 - x0) * q, y], own);

  // the swan-neck arm, its inner edge, and the stay under it
  const neck = (q: number, inset: number): [number, number] => {
    if (q < 0.35) {
      const a = (q / 0.35) * (Math.PI / 2);
      return [0.016 - (0.112 - inset) * Math.cos(a), 0.262 - (0.112 - inset) * Math.sin(a)];
    }
    const s = (q - 0.35) / 0.65;
    const m = 1 - s;
    return [0.016 * m ** 3 + 3 * 0.17 * m * m * s + 3 * 0.215 * m * s * s + 0.302 * s ** 3 - inset * s * 0.9, 0.15 * m ** 3 + 3 * 0.145 * m * m * s + 3 * 0.25 * m * s * s + 0.435 * s ** 3 + inset * (1 - s * 0.4)];
  };
  for (const [inset, own] of [[0, 0.75], [0.011, 0.16], [0.022, 0.3]] as const) line(0.75, (q) => neck(q, inset), own);
  for (const dx of [-0.112, -0.088]) line(0.06, (q) => [0.016 + dx, 0.25 + 0.062 * q], 0.4);
  for (const [dx, own] of [[0, 0.6], [0.016, 0.12]] as const) line(0.5, (q) => [0.062 + dx + 0.24 * q, 0.172 + 0.376 * q], own);

  // snow: near flakes are larger, faster and blow further
  const flakes = (g.cols * g.rows) / 14;
  for (let i = 0; i < flakes; i++) {
    const near = rand(i + 0.1);
    const y = g.top + wrap(rand(i + 0.4) + t * (0.03 + 0.07 * near)) * long;
    const x = (wrap(rand(i + 0.6) + t * 0.01 * (0.3 + near) + 0.008 * Math.sin(t * 0.8 + i)) * 2 - 1) * w;
    const own = 0.2 + 0.6 * near ** 1.6;
    const flake: Rgb = [0.96, 0.98, 1];
    dot(g, x, y, flake, own, SPARK, 0.6);
    if (near > 0.87) for (const [sx, sy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) dot(g, x + sx * g.ux, y + sy * g.uy, flake, own * 0.6, sx ? BAR : SPARK, 0.4);
    else if (near > 0.72) dot(g, x + g.ux, y, flake, own * 0.7, SPARK, 0.4);
  }

  // the lantern: a stepped cap, a narrow side pane, a wide front pane and a base
  const brown: Rgb = mix([0.68, 0.68, 0.56], [1, 0.78, 0.6], warm);
  area(g, lx - 0.08, lx + 0.08, 0.305, 0.48, (x, y, i) => {
    const u = x - lx;
    const cap = y < 0.32 ? 0.026 : y < 0.332 ? 0.052 : y < 0.346 ? 0.068 : 0;
    if (cap) return void (Math.abs(u) < cap && put(g, i, grey, 0.55 + 0.3 * rand(Math.floor(y / g.uy)) + 0.15 * lamp, BAR, 0.2));
    const half = 0.053 - (y - 0.346) * 0.09;
    if (Math.abs(u) > half || y > 0.47) return;
    if (y > 0.452) return put(g, i, brown, 0.16 + 0.4 * lamp * smooth(0.48, 0.45, y), UNDER, 0.2);
    const edge = Math.abs(u) > half - g.ux;
    const split = u + half * 0.32;
    if (Math.abs(split) < g.ux * 0.55) return put(g, i, grey, 0.08, POST);
    const slat = 0.72 + 0.28 * (Math.floor(y / g.uy) % 2); // the light comes through in bars
    if (split < 0) put(g, i, brown, edge ? 0.25 + 0.35 * lamp : (0.08 + 0.8 * lamp) * slat, edge ? POST : AIR);
    else put(g, i, glare, edge ? 0.22 + 0.5 * lamp : (0.14 + (0.86 - 0.35 * noise(x * 90, y * 60)) * lamp) * slat, edge ? POST : AIR);
    tone(g, i, split < 0 ? brown : glare, (split < 0 ? 0.24 : 0.36) * lamp);
  });
}

// ---------------------------------------------------------------- ginkgo

/** The gust at x, 0–1: it crosses the scene from left to right, and everything in the scene reads it. */
export function gustAt(x: number, t: number): number {
  return clamp(0.32 + 0.45 * Math.sin(x * 4 - t * 1.05) + 0.3 * Math.sin(x * 1.7 - t * 0.43 + 2));
}

/** The canopy's outline: how high it starts, and how low it hangs, at x. */
const domeAt = (x: number) => 0.125 + 0.31 * (Math.abs(x < 0 ? x : x * 0.94) / 0.445) ** 1.65;
const hemAt = (x: number) => 0.625 + 0.03 * Math.sin(x * 21 + 1) + 0.026 * Math.sin(x * 47) + 0.03 * noise(x * 60, 2) - 0.05 * smooth(0.4, 0.5, Math.abs(x));

/** Leaf clumps, back to front: x, y, size, how far forward, and a value for its colour. */
const CLUMPS = Array.from({ length: 230 }, (_, i) => {
  const x = (wrap(i * 0.61803) * 2 - 1) * 0.47;
  const from = domeAt(x) + 0.01;
  return [x, from + (hemAt(x) - from) * rand(i + 0.37), 0.034 + 0.04 * rand(i + 0.71), rand(i + 0.13), rand(i + 0.51)] as const;
}).sort((a, b) => a[3] - b[3]);

/** Where the canopy opens on the boughs: x, y, width, height, lean. */
const GAPS = [[-0.085, 0.3, 0.036, 0.036, 0], [-0.235, 0.445, 0.042, 0.05, 0], [-0.085, 0.495, 0.036, 0.05, 0.2], [0.03, 0.36, 0.022, 0.075, 0.3], [0.125, 0.33, 0.026, 0.075, -0.35], [0.085, 0.455, 0.04, 0.036, 0], [0.225, 0.485, 0.026, 0.085, -0.7], [-0.02, 0.6, 0.032, 0.06, 0], [0.15, 0.56, 0.03, 0.05, -0.3]] as const;

/** A ginkgo in autumn. One gust silvers the canopy, then bends the falling leaves, then stirs the litter under them. */
function ginkgo(g: Grid, t: number): void {
  const GROUND = 0.945;
  const FOOT = 0.068;
  const bark: Rgb = [0.72, 0.6, 0.5];

  // leaves far behind, too far to read
  for (let i = 0; i < 480 * g.half; i++) {
    const y = g.top + wrap(rand(i + 0.4) + t * (0.012 + 0.012 * rand(i + 0.2))) * (0.9 - g.top);
    dot(g, (rand(i + 0.6) * 2 - 1) * g.half + 0.02 * gustAt(0, t), y, [0.85, 0.87, 0.9], 0.16 + 0.62 * rand(i + 0.3) ** 2, SPARK);
  }

  // the trunk, and the boughs it fans into
  area(g, FOOT - 0.16, FOOT + 0.16, 0.5, GROUND + 0.012, (x, y, i) => {
    const girth = 0.04 + 0.03 * smooth(0.86, GROUND, y) ** 2 + 0.075 * smooth(0.7, 0.52, y) ** 1.5;
    const u = x - FOOT - 0.006 * Math.sin(y * 13);
    if (Math.abs(u) > girth) return;
    put(g, i, bark, (0.07 + 0.42 * noise(u * 190, y * 5) ** 2) * (1 - 0.5 * Math.abs(u) / girth) + 0.03, POST, 0.3);
    tone(g, i, bark, 0.008);
  });
  for (const [x, y, wide] of [[-0.09, 0.27, 3], [-0.27, 0.42, 3], [0.03, 0.22, 3], [0.13, 0.25, 3], [0.28, 0.42, 3], [0.36, 0.5, 2], [-0.12, 0.5, 3]] as const)
    trace(g, 0.6, (q) => [FOOT + (x - FOOT) * q ** 1.25, 0.66 + (y - 0.66) * q], (px, py, q) => {
      for (let s = 0; s < wide * (1.3 - q); s++) dot(g, px + s * g.ux, py, bark, 0.17 - 0.03 * s, POST);
    });

  // canopy: rounded clumps laid over one another, each lit from the upper left, all kept inside one ragged dome
  const front = new Float32Array(g.cols * g.rows);
  const gusts = Float32Array.from({ length: g.cols }, (_, c) => gustAt((c + 0.5 - g.cols / 2) * g.ux, t));
  for (const [cx, cy, size, near, hue] of CLUMPS) {
    const x0 = cx + (gustAt(cx, t) - 0.35) * 0.02 * (0.8 - cy);
    const tall = size * 0.85;
    area(g, x0 - size * 1.3, x0 + size * 1.3, cy - tall * 1.3, cy + tall * 1.3, (x, y, i) => {
      const dx = (x - x0) / size;
      const dy = (y - cy) / tall;
      const d = dx * dx + dy * dy;
      const z = 1 + near * 0.8 + 0.55 - 0.55 * d + 0.25 * g.grain[i]!; // grain makes the edges between clumps ragged
      if (d > 1.7 || z < front[i]!) return;
      const leafy = 0.055 * noise(x * 70, y * 60) + 0.02 * g.grain[i]!;
      if (y < domeAt(x) + leafy - 0.02 || y > hemAt(x) + 0.075 - leafy * 1.7) return;
      const gust = gusts[i % g.cols]!;
      let open = 0;
      for (const [hx, hy, rx, ry, lean] of GAPS) {
        const ex = x - hx - (y - hy) * lean;
        open = Math.max(open, 1.15 - (ex / rx) ** 2 - ((y - hy) / ry) ** 2);
      }
      open = clamp(Math.max(open, 0) + (1.5 * (noise(x * 38, y * 32) - 0.55) + 0.9 * smooth(0.62, 0.8, noise(x * 24 + 7, y * 20))) * smooth(0.02, 0.09, y - domeAt(x)));
      front[i] = z;
      if (open > 0.3 + 0.7 * g.grain[i]!) return void (g.own[i * 3]! > 0 || put(g, i, bark, 0.04 + 0.14 * g.grain[i]! ** 2, POST));
      const face = clamp(0.52 - 0.32 * dx - 0.4 * dy); // the side turned to the light
      const patch = noise(x * 9 + 4, y * 10);
      const sheen = smooth(0.5, 0.86, noise(x * 9 - t * 0.35, y * 10 + 2) * 0.62 + gust * 0.42) * (0.4 + 0.6 * face);
      let leaf = mix([0.74, 0.66, 0.42], [0.82, 0.78, 0.54], hue); // straw
      leaf = mix(leaf, [0.6, 0.43, 0.29], smooth(0.6, 0.85, patch) * 0.7); // rust
      leaf = mix(leaf, [0.56, 0.66, 0.46], smooth(0.5, 0.2, patch) * smooth(0.6, 0.15, y) * 0.7); // still green near the top
      leaf = mix(leaf, [0.86, 0.88, 0.9], sheen * 0.9); // turned over by the gust
      const fleck = 0.32 + 0.95 * rand(i + 0.41); // every leaf catches the light differently
      const lit = (0.42 + 1.1 * face ** 1.4 + 0.3 * sheen) * fleck * (1 - 0.8 * open) * (1 - 0.25 * smooth(0.45, 0.68, y));
      put(g, i, leaf, lit + 0.05 * gust * Math.sin(t * 6 + g.grain[i]! * 40), g.grain[i]! > 0.55 ? LEAF : PETAL);
      tone(g, i, leaf, 0.16 * (0.25 + face) * (1 - open));
    });
  }

  // litter on the ground, glinting where the gust passes
  area(g, -g.half, g.half, GROUND - 0.006, g.base, (x, y, i) => {
    const deep = smooth(GROUND + 0.075, GROUND + 0.01, y);
    if (g.grain[i]! > 0.35 + 0.45 * deep) return;
    const stir = gustAt(x, t) * (0.5 + 0.5 * Math.sin(t * 4 + g.grain[i]! * 80));
    put(g, i, mix([0.6, 0.36, 0.2], [0.86, 0.74, 0.5], rand(i + 0.7)), (0.08 + 0.42 * rand(i + 0.2) ** 3 + 0.12 * stir) * (0.35 + 0.65 * deep), LEAF, 0.7);
  });

  // leaves in the air; each lights the litter where it lands
  for (let i = 0; i < 230; i++) {
    const q = wrap(rand(i + 0.8) + t * (0.05 + 0.04 * rand(i)));
    const x0 = (rand(i + 0.2) * 2 - 1) * 0.47;
    const x = x0 + 0.014 * Math.sin(t * 2.2 + i) + (0.03 + 0.07 * gustAt(x0, t)) * q;
    const y = 0.6 + (GROUND - 0.59) * q;
    dot(g, x, y, i % 5 ? [0.95, 0.93, 0.84] : [1, 0.78, 0.5], (0.5 + 0.5 * rand(i + 0.6)) * (0.8 + 0.3 * Math.sin(t * 5 + i)), i % 3 ? SPARK : LEAF);
    if (q > 0.94) shine(g, x, GROUND + 0.008, 0.03, GOLD, (q - 0.94) * 6);
  }
}

// ---------------------------------------------------------------- tree

const TOP = 0.148;
const BOTTOM = 0.85;
const HEM = 0.8; // the needles start here, then the skirt drops to the bottom as it widens
const TIERS = 7;
/** Half the tree's width at height y: a blunt cone with soft skirts that tuck in under the hem. */
const girthAt = (y: number) => {
  const p = clamp((y - TOP) / (BOTTOM - TOP));
  return (0.044 + 0.276 * p + 0.034 * (wrap(p * TIERS) - 0.4) * (0.3 + p)) * (1 - 0.16 * smooth(0.93, 1.02, p));
};

const SPROUT = 0.4;
const CLIMB = 5;
/** The second of the tree's story that matches a job's progress: its height is the share done, and the lights, baubles and star wait for the finish. */
export const treeAt = (progress: number) => (progress < 1 ? SPROUT + CLIMB * progress : 14);

/** A fir knits itself upward behind a cap of frost that thaws to green. Bulbs wind round it and tint the needles beside them, then baubles. */
function tree(g: Grid, t: number, now = t % 22): void {
  const out = 1 - smooth(20.2, 21.8, now);
  const turn = t * 0.32;

  // night, and a field of snow running back from the bottom of the frame
  sky(g, [0.014, 0.036, 0.058]);
  area(g, -g.half, g.half, 0.52, g.base, (x, y, i) => {
    const drift = noise(x * 14 + 9, y * 40) * 0.6 + g.grain[i]! * 0.4;
    put(g, i, [0.62, 0.74, 0.86], (0.045 + 0.1 * drift ** 2) * smooth(0.5, 0.6, y), SPARK, 0.2);
  });
  for (let i = 0; i < 380 * g.half * (g.base - g.top); i++) {
    const near = rand(i + 0.1);
    const y = g.top + wrap(rand(i + 0.4) + t * (0.018 + 0.035 * near)) * (g.base - g.top);
    dot(g, (wrap(rand(i + 0.6) + 0.008 * Math.sin(t * 0.7 + i)) * 2 - 1) * g.half, y, [0.9, 0.95, 1], 0.35 + 0.65 * near, SPARK, 0.4);
  }

  // trunk: four columns of the same letter
  area(g, -0.027, 0.027, 0.77, 0.945, (x, y, i) => {
    if (now < 0.35 * smooth(0.95, 0.7, y)) return;
    put(g, i, [0.78, 0.56, 0.44], (0.26 + 0.22 * rand(Math.floor(x / g.ux) + 7)) * out, LEAF, 0.3);
    tone(g, i, [0.3, 0.13, 0.05], 0.16 * out);
  });

  // needles: each cell is born when the frost line reaches it
  const spread = 0.62 + 0.38 * smooth(0.5, 1.7, now);
  const hem = HEM + (BOTTOM - HEM) * smooth(0.8, 2, now);
  area(g, -0.36, 0.36, TOP - 0.01, BOTTOM + 0.03, (x, y, i) => {
    const w = girthAt(y) * spread;
    const u = x / w;
    const rag = noise(x * 48, y * 70);
    if (Math.abs(u) > 0.94 + (0.032 / w) * (noise(x * 22 + 5, y * 40) + 0.5 * g.grain[i]! - 0.75) || y > hem + 0.03 * (rag - 0.35) - 0.02 * u * u || y < TOP) return;
    const step = Math.floor((y - TOP) / 0.03); // the frost climbs in ledges
    const born = SPROUT + CLIMB * (clamp((HEM - y) / (HEM - TOP)) + (0.06 * u * u + 0.02 * rand(step)) * smooth(HEM, HEM - 0.1, y));
    const age = now - born;
    if (age < 0 || g.grain[i]! > out * 1.02) return;
    const frost = 1 - smooth(0.45, 0.85, age + 0.25 * (g.grain[i]! - 0.5));
    const skirt = wrap(((y - TOP) / (BOTTOM - TOP)) * TIERS); // each skirt shades the one under it
    const round = Math.sqrt(Math.max(0, 1 - u * u * 0.92));
    const lit = (0.34 + 0.5 * round + 0.2 * skirt - 0.1 * u) * (0.8 + 0.4 * noise(x * 26, y * 30));
    const needle = mix([0.4, 0.86, 0.55], [0.66, 0.95, 0.74], g.grain[i]!);
    put(g, i, mix(needle, [0.93, 0.95, 1], frost), (0.08 + 0.26 * lit * (0.4 + 0.9 * g.grain[i]!)) * (1 - frost) + (0.4 + 0.28 * g.grain[i]!) * frost, frost > 0.5 ? BALL : LEAF, 0.34, [0.9, 0.84, 0.6]);
    tone(g, i, mix([0.015, 0.2, 0.1], [0.3, 0.32, 0.36], frost), 0.26 + 0.44 * lit);
  });

  // a string of lights, wound five times round and turning
  const lights = 50;
  const seat = (q: number, phase = 0): [number, number, number] => {
    const y = BOTTOM - 0.06 - (BOTTOM - TOP - 0.13) * q;
    const a = q * 5 * TAU + turn + phase;
    return [Math.sin(a) * girthAt(y) * 0.98, y + 0.022 * Math.cos(a), Math.cos(a)];
  };
  const strung = smooth(5.8, 10.6, now) * 1.001;
  for (let k = 0; k < 1300; k++) {
    const [x, y, z] = seat(k / 1300);
    if (k / 1300 < strung && z > -0.1 && noise(k * 0.09, 3) > 0.36) dot(g, x, y, [1, 0.55, 0.26], (0.55 + 0.35 * (1 - Math.max(0, z))) * out, BAR);
  }
  for (let i = 0; i < lights; i++) {
    const q = i / lights;
    const [x, y, z] = seat(q);
    if (q >= strung || z < -0.12) continue;
    const fresh = Math.exp(-(strung - q) * 14);
    const a = out * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 2.1) + fresh) * smooth(-0.12, 0.2, z);
    const bulb: Rgb = i % 4 ? [1, 0.88, 0.62] : [0.86, 0.95, 1];
    dot(g, x, y, bulb, 0.7 + 2 * a, SNOW);
    for (const s of [-1, 1]) dot(g, x + s * g.ux, y, bulb, 0.25 + 0.5 * a, SNOW);
    shine(g, x, y, 0.045, bulb, 0.9 * a);
    cloud(g, x, y, 0.038, bulb, 0.3 * a);
  }

  // baubles: glass, with a highlight, turning with the lights
  for (let i = 0; i < 18; i++) {
    const hung = smooth(9.6 + i * 0.15, 10 + i * 0.15, now) * out;
    const [x, y, z] = seat(0.04 + rand(i + 0.35) * 0.86, 1.1 + i * 1.9);
    if (hung <= 0 || z < -0.05) continue;
    const glass: Rgb = i % 6 ? [0.86, 0.07, 0.13] : [1, 0.6, 0.18];
    const r = 0.0175 * hung;
    area(g, x - r, x + r, y - r, y + r, (bx, by, k) => {
      const d = dist(bx - x, by - y) / r;
      if (d > 1.05) return;
      put(g, k, mix(glass, WHITE, smooth(0.7, 0, dist(bx - x + r * 0.4, by - y + r * 0.45) / r) * 0.7), 0.95 - 0.4 * d, BALL);
      tone(g, k, glass, 0.85 - 0.3 * d);
    });
  }

  // the crown
  const crown = smooth(12.6, 13.4, now) * out;
  if (crown > 0) {
    for (let k = 0; k < 8; k++) {
      const long = k % 2 ? 0.02 : 0.045;
      trace(g, long, (q) => [Math.cos((k * TAU) / 8) * q * long, TOP - 0.012 + Math.sin((k * TAU) / 8) * q * long], (x, y, q) => dot(g, x, y, [1, 0.9, 0.6], crown * (2.4 - 1.5 * q), SNOW));
    }
    shine(g, 0, TOP, 0.14, GOLD, crown * (0.8 + 0.15 * Math.sin(t * 1.7)));
    cloud(g, 0, TOP - 0.012, 0.1, GOLD, 0.3 * crown);
  }
}

// ---------------------------------------------------------------- lily

/** One side of a swallowtail, from the body out. The body's middle is 0, 0 and the wing is 1 wide. */
const FORE: Point[] = [[0.03, -0.2], [0.26, -0.42], [0.55, -0.64], [0.8, -0.74], [0.93, -0.66], [1, -0.42], [1, -0.16], [0.9, 0.02], [0.68, 0.13], [0.36, 0.14], [0.04, 0.1]];
const HIND: Point[] = [[0.03, -0.02], [0.4, 0.06], [0.72, 0.1], [0.77, 0.24], [0.72, 0.36], [0.74, 0.46], [0.62, 0.52], [0.56, 0.62], [0.51, 0.82], [0.45, 0.8], [0.43, 0.6], [0.3, 0.56], [0.2, 0.44], [0.05, 0.34]];

/** A gold butterfly over a red spider lily. Each wingbeat pushes the filaments under it, and its glow warms the petals. */
function lily(g: Grid, t: number): void {
  const swing = (t * TAU) / 4.4;
  const beat = 0.5 + 0.5 * Math.sin(t * 5.2); // 1 open, 0 folded
  const push = Math.cos(t * 5.2 - 0.9); // the air follows the wing
  const bx = 0.035 + 0.095 * Math.sin(swing);
  const by = 0.275 + 0.022 * Math.sin(swing * 2 + 1);
  const bank = 0.33 * Math.sin(swing + 1.9);
  const cx = -0.012;
  const cy = 0.765;

  sky(g, [0.012, 0.007, 0.007]);

  // the moon: a ring, thick on the left
  const mx = -0.082;
  const my = 0.35;
  area(g, mx - 0.36, mx + 0.36, my - 0.36, my + 0.36, (x, y, i) => {
    const d = dist(x - mx, y - my);
    const inner = Math.max(dist(x - mx - 0.046, y - my) - 0.322, d - 0.337); // above 0 on the ring, which is only a hair wide on the right
    if (d > 0.35 + 0.01 * g.grain[i]!) return;
    const lit = smooth(-0.045, 0.07, inner);
    if (inner > 0) put(g, i, [0.26, 0.62, 0.78], (0.24 + 0.3 * lit) * (0.5 + 0.7 * g.grain[i]!), SPARK, 0.2);
    tone(g, i, [0.03, 0.24, 0.42], 0.02 + 0.46 * lit ** 1.8);
  });

  // dust, some of it out of focus
  for (let i = 0; i < 60 * g.half; i++) {
    const x = (rand(i + 0.5) * 2 - 1) * g.half + 0.02 * Math.sin(t * 0.5 + i);
    const y = g.base - wrap(rand(i + 0.9) + t * 0.012) * (g.base - g.top);
    if (i % 3) dot(g, x, y, i % 2 ? [0.8, 0.85, 1] : [1, 0.6, 0.6], 0.25 + 0.45 * Math.max(0, Math.sin(t * 1.4 + i * 2)), SPARK);
    else cloud(g, x, y, 0.02 + 0.015 * rand(i), i % 2 ? [0.5, 0.06, 0.14] : [0.08, 0.16, 0.3], 0.3);
  }

  shine(g, bx, by + 0.06, 0.5, GOLD, 0.45 + 0.35 * beat);

  // The flower is modelled in the round and turns a little, so petals pass in front of one another.
  const front = new Float32Array(g.cols * g.rows).fill(-9);
  const spin = 0.45 * Math.sin(t * 0.33) + 0.3;
  type Vec = [number, number, number]; // right, up, toward the viewer
  const plot = (p: Vec): Vec => [cx + p[0], cy - p[1] * 0.97 + p[2] * 0.2, p[2]]; // seen from just above
  const red: Rgb = [0.88, 0.12, 0.08];

  // stem
  area(g, cx - 0.04, cx + 0.04, cy, g.base, (x, y, i) => {
    const q = (y - cy) / 0.24;
    const u = (x - cx - 0.012 * Math.sin(t * 0.4) * q * q) / (0.023 + 0.012 * smooth(0.12, 0, q));
    if (Math.abs(u) > 1) return;
    const skin = mix([0.95, 0.85, 0.4], [0.32, 0.92, 0.38], smooth(0, 0.3, q));
    put(g, i, skin, (0.82 - 0.4 * u * u) * (0.8 + 0.3 * g.grain[i]!), AIR, 0.35);
    tone(g, i, mix([0.3, 0.26, 0.06], [0.03, 0.34, 0.09], smooth(0, 0.3, q)), 0.95 - 0.5 * u * u);
    front[i] = 0.052;
  });

  for (let f = 0; f < 7; f++) {
    // each floret leans out from the centre
    const turn = (f * TAU) / 7 + spin + 0.12 * Math.sin(f * 5);
    const lean = 1.12 + 0.16 * Math.sin(f * 3.1);
    const axis: Vec = [Math.sin(lean) * Math.cos(turn), Math.cos(lean), Math.sin(lean) * Math.sin(turn)];
    const side: Vec = [-Math.sin(turn), 0, Math.cos(turn)];
    const over: Vec = [axis[1] * side[2] - axis[2] * side[1], axis[2] * side[0] - axis[0] * side[2], axis[0] * side[1] - axis[1] * side[0]];
    const mouth: Vec = [axis[0] * 0.105, axis[1] * 0.09, axis[2] * 0.105];

    // six ribbon petals that open, then curl right back
    for (let p = 0; p < 6; p++) {
      const a = (p * TAU) / 6 + f;
      const id = f * 6 + p;
      const out: Vec = [0, 1, 2].map((k) => side[k]! * Math.cos(a) + over[k]! * Math.sin(a)) as unknown as Vec;
      const across: Vec = [0, 1, 2].map((k) => over[k]! * Math.cos(a) - side[k]! * Math.sin(a)) as unknown as Vec;
      const long = (0.225 + 0.07 * rand(id)) * (1 + 0.16 * Math.abs(out[1]!)); // the ones on top and underneath reach furthest
      const curl = 1.35 + 1.1 * rand(id + 0.4);
      const at: Vec = [...mouth];
      const steps = Math.ceil(long / (g.uy * 0.5));
      for (let k = 0; k <= steps; k++) {
        const q = k / steps;
        const bend = 0.35 + curl * q ** 1.15 + 0.05 * push * q;
        for (let n = 0; n < 3; n++) at[n]! += (axis[n]! * Math.cos(bend) + out[n]! * Math.sin(bend)) * (long / steps);
        at[1]! -= (0.09 * q * long) / steps; // its own weight
        const w = 0.03 * Math.sin(Math.PI * (0.12 + 0.88 * q) ** 0.8) ** 0.6 + 0.003;
        const wave = 0.86 + 0.14 * Math.sin(q * 34 + id * 2);
        for (let s = -1; s <= 1; s += (g.ux * 0.7) / w) {
          const [x, y, z] = plot([at[0]! + across[0]! * s * w, at[1]! + across[1]! * s * w, at[2]! + across[2]! * s * w]);
          const i = cellAt(g, x, y);
          if (i < 0 || z < front[i]! || Math.abs(s) > wave) continue;
          front[i] = z;
          const depth = clamp(0.5 + z * 2.6); // petals at the back fall into shade
          const lit = (0.1 + 0.68 * depth) * (1 - 0.7 * s ** 4) * (0.7 + 0.35 * smooth(0, 0.45, q));
          put(g, i, mix(red, [1, 0.36, 0.24], 0.24 * (1 - s * s) * depth), lit * (0.85 + 0.3 * g.grain[i]!), PETAL, 0.16, [1, 0.7, 0.5]);
          tone(g, i, [0.9, 0.05, 0.03], lit * 0.95);
        }
      }
    }

    // long filaments that sweep out and up, each with a lit tip; the ones under the butterfly move most
    for (let p = 0; p < 4; p++) {
      const id = f * 4 + p + 60;
      const way = turn + (p - 1.5) * 0.2;
      const from = 1.62 - 0.5 * rand(id);
      const long = 0.35 + 0.08 * rand(id + 0.3);
      const at: Vec = [...mouth];
      const steps = Math.ceil(long / (g.ux * 0.8));
      for (let k = 0; k <= steps; k++) {
        const q = k / steps;
        const under = Math.max(0, 1 - Math.abs(cx + at[0]! - bx) / 0.24);
        const rise = from - 0.95 * q + 0.1 * push * q * (0.3 + under);
        at[0]! += (Math.sin(rise) * Math.cos(way) * long) / steps;
        at[1]! += (Math.cos(rise) * long) / steps;
        at[2]! += (Math.sin(rise) * Math.sin(way) * long) / steps;
        const [x, y, z] = plot(at);
        const i = cellAt(g, x, y);
        if (i < 0 || z + 0.03 < front[i]!) continue;
        put(g, i, [1, 0.24, 0.17], 0.6 + 0.2 * q, PETAL, 0.2, [1, 0.7, 0.5]);
        tone(g, i, [1, 0.07, 0.04], 0.4);
        if (k === steps) {
          dot(g, x, y, [1, 0.88, 0.62], 1.5, BALL);
          shine(g, x, y, 0.02, GOLD, 0.6);
        }
      }
    }
  }

  // the butterfly: it banks as it swings, and the far wing looks narrower
  const cos = Math.cos(bank);
  const sin = Math.sin(bank);
  const open = 0.62 + 0.38 * beat;
  const size = 0.225;
  area(g, bx - 0.34, bx + 0.34, by - 0.3, by + 0.3, (x, y, i) => {
    const lx = ((x - bx) * cos + (y - by) * sin) / size;
    const v = (-(x - bx) * sin + (y - by) * cos) / size;
    const u = Math.abs(lx) / (open * (1 + 0.6 * bank * Math.sign(lx)));
    if (Math.abs(lx) < 0.05 * (1 - 0.5 * Math.abs(v)) + 0.012 && v > -0.34 && v < 0.42) {
      put(g, i, [0.92, 0.88, 0.76], 0.9 - 0.5 * Math.abs(v), AIR);
      return tone(g, i, [0.5, 0.42, 0.26], 0.4);
    }
    if (v < -0.3 && v > -0.62 && Math.abs(Math.abs(lx) - (-v - 0.3) * 0.5) < 0.025) return put(g, i, [0.9, 0.7, 0.4], 0.45, SPARK);
    const wing = within(FORE, u, v);
    const tail = wing > 0 ? 0 : within(HIND, u, v);
    if (wing <= 0 && tail <= 0) return;
    const a = Math.atan2(v + 0.05, u);
    const vein = smooth(0.25, 0, Math.abs(Math.sin(a * 9))); // dark ribs running out from the body
    const rim = smooth(0.09, 0.02, wing > 0 ? wing : tail);
    const eye = wing > 0 ? 0 : smooth(0.17, 0.09, dist(u - 0.42, (v - 0.26) * 1.1));
    const heart = wing > 0 ? smooth(0.42, 0.1, dist(u - 0.62, v + 0.28)) : 0;
    const scale = wing > 0 ? mix([0.94, 0.7, 0.26], [0.96, 0.54, 0.13], heart) : mix([0.92, 0.68, 0.4], [0.74, 0.46, 0.28], smooth(0.3, 0, v));
    const gold = mix(mix(scale, [1, 0.9, 0.62], rim * 0.8), [0.5, 0.13, 0.08], eye);
    const lit = ((wing > 0 ? 0.54 : 0.5) + 0.2 * rim - 0.2 * vein - 0.12 * eye) * (0.78 + 0.26 * beat) * (0.85 + 0.3 * g.grain[i]!);
    put(g, i, gold, lit, PETAL);
    tone(g, i, mix(wing > 0 ? [0.8, 0.44, 0.06] : [0.5, 0.25, 0.1], [0.2, 0.03, 0.02], eye), 0.8 * lit);
  });
}

// Type size, spacing and glow are the scene's own: the fir is set large, the fireworks almost too fine to read.
export const ASCII_SCENES = {
  fireworks: { paint: fireworks, still: 4.6, rows: 170, cell: 0.55, pale: 0.1, fill: 0.28, glow: 0.9 },
  snowfall: { paint: snowfall, still: 1, rows: 88, cell: 0.666, pale: 0, fill: 0.03, glow: 0.14 },
  ginkgo: { paint: ginkgo, still: 4, rows: 108, cell: 0.666, pale: 0.05, fill: 0.14, glow: 0.12 },
  tree: { paint: tree, still: 16, rows: 65, cell: 0.666, pale: 0.12, fill: 0.08, glow: 0.3 },
  lily: { paint: lily, still: 0.3, rows: 88, cell: 0.585, pale: 0.03, fill: 0.3, glow: 0.35 },
  ...PLACES,
} satisfies Record<string, AsciiScript>;
