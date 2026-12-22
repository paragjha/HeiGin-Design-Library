// Scenes built round one lamp. The land in them gives off almost no light of its own: how much of it you
// see is decided by the thing at the centre, and by whatever stands or passes in front of it.
import { AIR, BALL, BAR, FALL, LEAF, PETAL, POST, RISE, SNOW, SPARK, UNDER, WATER, area, cellAt, cloud, dot, rand, type AsciiScript, type Grid, type Rgb } from "./ascii-engine";
import { TAU, clamp, dist, mix, noise, put, rod, smooth, stroke, tone, trace, within, wrap, type Point } from "./ascii-brush";

/** The parts of a scene that never move, painted once for each grid and copied in after that. `light` is kept too: a scene uses it to store how far its lamps reach. */
function fixed(paint: (g: Grid) => void): (g: Grid) => void {
  const kept = new WeakMap<Grid, Pick<Grid, "own" | "skin" | "light" | "mist" | "set">>();
  return (g) => {
    const had = kept.get(g);
    if (had) for (const k of ["own", "skin", "light", "mist", "set"] as const) g[k].set(had[k]);
    else {
      paint(g);
      kept.set(g, { own: g.own.slice(), skin: g.skin.slice(), light: g.light.slice(), mist: g.mist.slice(), set: g.set.slice() });
    }
  };
}

/** Turns stored reach into light: the three values of a cell are how far up to three lamps carry to it. */
function kindle(g: Grid, a: Rgb, b: Rgb = [0, 0, 0], c: Rgb = [0, 0, 0]): void {
  for (let i = 0; i < g.light.length; i += 3) {
    const [x, y, z] = [g.light[i]!, g.light[i + 1]!, g.light[i + 2]!];
    for (let k = 0; k < 3; k++) g.light[i + k] = a[k]! * x + b[k]! * y + c[k]! * z;
  }
}

const reach = (g: Grid, i: number, a: number, b = 0, c = 0) => g.light.set([a, b, c], i * 3);

/** The wind at each column, 0–1. A gust comes along every seven seconds or so, crosses from left to right, and dies away slowly behind its front. */
const windAt = (g: Grid, t: number) =>
  Float32Array.from({ length: g.cols }, (_, c) => {
    let air = 0;
    for (const back of [0, 1]) {
      const k = Math.floor(t / 7) - back;
      const since = t - 7 * k - 2.4 * rand(k + 0.5) - ((c + 0.5 - g.cols / 2) * g.ux + 1) * 1.1;
      if (since > 0) air += (1 + 0.7 * rand(k + 0.9)) * smooth(0, 0.8, since) * Math.exp(-since / 1.5);
    }
    return Math.min(1, air);
  });

// ---------------------------------------------------------------- desk

const FIELD = 0.6; // the horizon
const DESK: Point = [0.07, 0.8]; // where the desk stands
/** From the drawing's own measure to the scene: the figure is drawn about a point on the ground between the chair and the desk. */
const seat = (x: number, y: number): Point => [(x - DESK[0]) * 200 + 384, (y - DESK[1]) * 200 + 304];

const TORSO: Point[] = [[344, 245], [350, 240.5], [358, 240.5], [366, 245], [369.5, 256], [367, 267], [343, 268], [340.5, 256]];
const ARM: Point[] = [[364, 246], [368, 248], [371, 256], [376, 261], [374, 264.5], [367, 262], [363, 254]];
const LEGS: Point[] = [[343, 267], [368, 265.5], [376, 272], [378, 299], [381, 303], [371, 303], [369.5, 282], [344, 282]];

/** How far a point on the ground is from the desk, and whether the sitter's shadow falls on it. */
function fromDesk(x: number, y: number): [number, number] {
  const near = 1 / Math.max(0.004, y - FIELD);
  const X = x * near - DESK[0] / (DESK[1] - FIELD);
  const Z = 0.75 * (near - 1 / (DESK[1] - FIELD));
  const along = -X;
  const shade = smooth(0.4, 0.9, along) * smooth(0.5, 0.3, Math.abs(Z + 0.05) / Math.max(0.1, along));
  return [dist(X, Z), shade * smooth(9, 2, along)];
}

const deskSet = fixed((g) => {
  area(g, -g.half, g.half, g.top, FIELD + 0.02, (x, y, i) => {
    // dusk: the last of it lies along the horizon
    const q = clamp((y - g.top) / (FIELD - g.top));
    const low = mix([0.09, 0.4, 0.5], [0.7, 0.4, 0.38], smooth(0.15, 0.7, q));
    const tint = mix(low, [1, 0.54, 0.12], smooth(0.6, 0.98, q));
    const band = noise(x * 2.2 + 3, y * 26) * 0.6 + noise(x * 6, y * 60) * 0.4;
    const lit = (0.15 + 0.26 * smooth(0.3, 1, q)) * (0.55 + 0.9 * band);
    put(g, i, tint, lit * (0.6 + 0.8 * g.grain[i]!), q > 0.55 && band > 0.62 ? BAR : AIR);
    const air = 0.25 + 0.3 * smooth(0.5, 1, q) ** 2;
    // hills, higher on the left
    const ridge = FIELD - 0.004 - (0.012 + 0.07 * smooth(0.15, -0.9, x)) * (0.45 + 0.55 * noise(x * 5 + 9, 1)) - 0.012 * noise(x * 19 + 2, 4);
    if (y > ridge) put(g, i, [0.62, 0.36, 0.24], 0.1 + 0.1 * g.grain[i]! + 0.2 * smooth(ridge + 0.014, ridge, y), LEAF);
    tone(g, i, mix([tint[0] * air, tint[1] * air, tint[2] * air], [0.06, 0.035, 0.025], smooth(ridge - 0.014, ridge + 0.012, y)), 1);
  });
  area(g, -g.half, g.half, FIELD, g.base, (x, y, i) => {
    const near = 1 / (y - FIELD + 0.004);
    const [d, shade] = fromDesk(x, y);
    const mound = noise(x * near * 0.32 + 5, near * 0.5) * 0.7 + noise(x * near * 1.1, near * 1.7) * 0.3;
    const tuft = noise(x * 90, y * 34) * 0.6 + g.grain[i]! * 0.4;
    const green = mix([0.2, 0.62, 0.24], [0.62, 0.86, 0.36], tuft);
    const speck = rand(i + 0.37) > 0.975;
    put(g, i, speck ? [1, 0.86, 0.36] : green, 0.03 + 0.05 * mound * tuft, LEAF, (0.25 + 1.1 * tuft ** 1.3) * (0.5 + 0.8 * mound) * (speck ? 1.6 : 1));
    tone(g, i, mix([0.03, 0.09, 0.05], [0.3, 0.16, 0.07], smooth(0.05, 0, y - FIELD)), 0.35 * (0.4 + mound)); // the dusk still touches the far edge
    const front = 0.4 + 0.6 * smooth(1.5, -1.5, 1.2 * (near - 1 / (DESK[1] - FIELD))); // the screen faces us, so the near side gets the most
    reach(g, i, (1.5 * front * (1 - 0.85 * shade)) / (1 + (d / 1.9) ** 2) ** 1.15);
  });
});

/** When each line is typed, and how long it takes: a few in a row, then a pause to read them. */
const LINES = [[0.9, 1.2], [2.3, 0.8], [3.3, 1.3], [7.2, 0.9], [8.3, 0.6], [11.4, 1.2], [12.8, 0.9], [13.9, 0.7], [14.8, 1.2]] as const;
const SHIFT = 19; // then it starts over

/** Someone at a computer in an open field at dusk. The screen is the only lamp: each line finished on it sends a ring of light out through the grass, and the sitter's shadow lies across it. */
function desk(g: Grid, t: number): void {
  deskSet(g);
  const lap = Math.floor(t / SHIFT);
  const s = t - lap * SHIFT;
  const done = LINES.map(([from, long]) => s - from - long); // seconds since each line was finished
  const n = LINES.filter(([from]) => s >= from).length;
  const row = lap * LINES.length + n;
  const [from, long] = LINES[n - 1] ?? [-3, 1];
  const typed = clamp((s - from) / long);
  const since = s - from - long;
  const rest = smooth(0.35, 1.2, since) * smooth(0.05, 0.7, (LINES[n]?.[0] ?? SHIFT + LINES[0][0]) - s); // sitting back to read
  const screen: Rgb = [0.55, 1, 0.62];
  const power = (0.2 + 0.8 * smooth(0.1, 0.9, t)) * done.reduce((sum, q) => sum + (q > 0 ? 0.24 * smooth(0, 0.1, q) * Math.exp(-q * 3) : 0), 0.86 + 0.04 * Math.sin(t * 1.9));
  kindle(g, mix([0, 0, 0], screen, power));

  // wind through the grass: it leans the blades and turns their pale side up, but only the lamp shows it
  const wind = windAt(g, t);
  area(g, -g.half, g.half, FIELD + 0.012, g.base, (x, y, i) => {
    const near = 1 / (y - FIELD + 0.004);
    const gust = 0.55 * noise(x * near * 0.35 - t * 0.55, near * 0.6 + t * 0.12) + 0.75 * wind[i % g.cols]! * (0.5 + noise(x * near * 0.9 - t * 1.6, near));
    const [d] = fromDesk(x, y);
    let lit = 0.5 + 1 * gust;
    for (const q of done) if (q > 0 && q < 2.4) lit += 1.25 * Math.exp(-(((d - q * 3.6) / 0.6) ** 2)) * (1 - q / 2.4);
    for (let k = 0; k < 3; k++) g.light[i * 3 + k]! *= lit;
    const lean = gust + 0.35 * (g.grain[i]! - 0.5);
    g.set[i] = y < FIELD + 0.07 ? SPARK : lean > 0.62 ? RISE : lean > 0.3 ? POST : g.grain[i]! > 0.5 ? LEAF : FALL;
  });

  // stars
  for (let i = 0; i < 46 * g.half; i++) dot(g, (rand(i + 0.3) * 2 - 1) * g.half, g.top + rand(i + 0.7) ** 1.4 * (FIELD * 0.7 - g.top), [0.85, 0.95, 1], 0.35 + 0.35 * Math.sin(t * 1.3 + i) ** 2, SPARK);
  // one falls during the long pause
  const fall = (s - 17) / 0.9;
  if (fall > 0 && fall < 1) trace(g, 0.16, (q) => [0.52 - 0.42 * fall + 0.14 * q, 0.1 + 0.14 * fall - 0.047 * q], (x, y, q) => dot(g, x, y, [0.9, 0.97, 1], 1.3 * (1 - q) ** 2 * Math.sin(fall * Math.PI), q < 0.1 ? SNOW : RISE));

  // the sitter, the chair and the desk, lit from the screen's side. The hands move while a line is typed; then the sitter leans back
  const tap = since < 0 && rand(Math.floor(t * 8)) > 0.5 ? 1.7 : 0;
  area(g, DESK[0] - 0.26, DESK[0] + 0.12, 0.42, 0.81, (x, y, i) => {
    const [rear, py] = seat(x, y);
    let px = rear;
    const side = smooth(342, 372, px); // toward the lamp
    const part = (rgb: Rgb, own: number, lit: number, set: number) => {
      put(g, i, rgb, own, set, 1);
      tone(g, i, rgb, 0.02);
      for (let k = 0; k < 3; k++) g.light[i * 3 + k] = screen[k]! * lit * power;
    };
    const wood: Rgb = [0.62, 0.34, 0.2];
    if (py > 304.5) return;
    // desk
    if (px > 369 && px < 403 && py > 263 && py < 266) return part(wood, 0.1, 1.1, BAR);
    if (px > 371 && px < 401 && py >= 266 && py < 271.5) return part(wood, 0.05, 0.42, UNDER);
    if (py >= 266 && (Math.abs(px - 372.5) < 1.2 || Math.abs(px - 399.5) < 1.2)) return part(wood, 0.05, 0.5 * smooth(306, 270, py) + 0.12, POST);
    // chair, in front of the sitter's back
    if (py > 262 && py < 304 && Math.abs(px - 340.5) < 1.1) return part(wood, 0.05, 0.34, POST);
    if (py > 281 && py < 304 && Math.abs(px - 361) < 1.1) return part(wood, 0.05, 0.4, POST);
    if (px > 339 && px < 362 && ((py > 281 && py < 283.6) || (py > 292 && py < 293.6))) return part(wood, 0.05, 0.4, BAR);
    if (px > 340 && px < 352 && (Math.abs(py - 266) < 0.9 || Math.abs(py - 272) < 0.9)) return part(wood, 0.05, 0.3, BAR);
    // the sitter
    px += (4.2 * rest - 0.9 * (since < 0 ? 1 : 0)) * smooth(272, 232, py);
    const head = dist((px - 354.5) / 5.4, (py - 232.5) / 6.8);
    if (head < 1) return py < 233.5 - (px - 354) * 0.2 ? part([0.4, 0.3, 0.24], 0.04, 0.15 + 0.9 * side ** 2, LEAF) : part([0.95, 0.72, 0.56], 0.05, 0.1 + 1.1 * smooth(353, 360, px), PETAL);
    if (Math.abs(px - 354.5) < 2.6 && py > 236 && py < 243) return part([0.95, 0.7, 0.54], 0.05, 0.2 + 0.8 * smooth(353, 358, px), PETAL);
    const reachOut = within(ARM, px, py + tap * smooth(365, 372, px));
    if (reachOut > 0) return part([0.96, 0.9, 0.7], 0.08, 0.5 + 0.8 * smooth(364, 374, px), PETAL);
    const back = within(TORSO, px, py);
    if (back > 0) return part([0.96, 0.9, 0.7], 0.07, (0.14 + 0.95 * side ** 1.8 + 0.2 * smooth(347, 342, px)) * (0.7 + 0.5 * noise(px * 0.32, py * 0.18)) * (0.65 + 0.35 * smooth(0, 2.5, back)), PETAL);
    if (within(LEGS, rear, py) > 0) return part([0.34, 0.36, 0.42], 0.05, 0.12 + 0.75 * side ** 2, LEAF);
  });

  // the computer: a pale case round a green tube, with lines being typed on it
  area(g, DESK[0] - 0.06, DESK[0] + 0.12, 0.44, 0.61, (x, y, i) => {
    const [px, py] = seat(x, y);
    if (px > 379 && px < 400 && py >= 259 && py < 263) return put(g, i, [0.8, 0.78, 0.66], 0.24, UNDER);
    if (px < 376 || px > 402 || py < 235 || py > 259) return;
    const u = (px - 379.5) / 19;
    const v = (py - 238.5) / 16.5;
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      put(g, i, [0.86, 0.85, 0.72], (u < 0 || v < 0 ? 0.4 : 0.3) + 0.1 * power, py < 237 ? UNDER : px < 378 || px > 400.5 ? POST : AIR);
      return tone(g, i, [0.4, 0.42, 0.32], 0.24);
    }
    // a line of type to every other row, the newest at the bottom, with a cursor at its end
    const down = Math.floor((v * 0.0825) / g.uy);
    const words = row + 1 - Math.floor(0.0825 / g.uy / 2) + (down >> 1);
    const end = 0.05 + (words === row ? typed : 1) * (0.3 + 0.55 * rand(words));
    const cursor = words === row && u >= end && u < end + 0.08 && (since < 0 || wrap(since * 1.1) < 0.55);
    const written = down % 2 === 0 && words <= row && (cursor || (u > 0.05 && u < end && rand(words * 31 + Math.floor(u * 17)) > 0.16));
    put(g, i, written ? [0.86, 1, 0.86] : screen, (written ? 1.05 : 0.36) * power, written ? BALL : BAR);
    tone(g, i, screen, (0.62 - 0.35 * dist(u - 0.5, v - 0.5)) * power);
  });
  cloud(g, DESK[0] + 0.028, 0.545, 0.2, screen, 0.3 * power);
}

// ---------------------------------------------------------------- monitor

const SHORE = 0.485; // where the meadow meets the sky, in the glass and outside it
const CASE = [-0.215, 0.29, 0.247, 0.725] as const; // left, top, right, bottom
const GLASS = [-0.165, 0.34, 0.197, 0.657] as const;

/** Flowers from the back of the meadow to the front: x, y, size, kind, lean. */
const FLOWERS = [
  // the ones that make the picture
  ...([[-0.118, 0.518, 0.036, 0], [-0.034, 0.571, 0.036, 0], [0.153, 0.506, 0.02, 0], [0.188, 0.569, 0.025, 0], [-0.012, 0.522, 0.018, 0], [-0.262, 0.495, 0.02, 0], [-0.335, 0.6, 0.027, 0], [-0.284, 0.705, 0.021, 0], [0.283, 0.617, 0.03, 0], [0.293, 0.69, 0.034, 0], [-0.206, 0.79, 0.024, 0], [0.022, 0.81, 0.055, 0], [0.176, 0.812, 0.03, 0], [-0.133, 0.9, 0.061, 0], [0.135, 0.532, 0.014, 1], [0.14, 0.609, 0.016, 1], [0.264, 0.648, 0.018, 1], [0.328, 0.763, 0.022, 1], [0.32, 0.963, 0.028, 1], [0.077, 0.576, 0.013, 2], [-0.074, 0.838, 0.013, 2], [0.318, 0.925, 0.014, 2], [-0.4, 0.86, 0.045, 0], [0.42, 0.84, 0.04, 0]] as const).map((f) => [...f]),
  ...Array.from({ length: 420 }, (_, i) => {
    const q = rand(i + 0.21) ** 1.7;
    return [(rand(i + 0.57) * 2 - 1) * 1.5, SHORE + 0.012 + 0.62 * q, (0.005 + 0.024 * q) * (0.7 + 0.6 * rand(i + 0.13)), [0, 1, 1, 2, 3, 3, 4, 4][i % 8]!];
  }),
].sort((a, b) => a[1]! - b[1]!) as [number, number, number, number][];
const PETALS: Rgb[] = [[1, 0.62, 0.8], [1, 0.8, 0.16], [0.95, 0.16, 0.22], [0.42, 0.36, 0.95], [0.9, 0.94, 1]];

/** Fair-weather clouds: x, y of the base, width, height. */
const HEAPS = [[-0.04, 0.215, 0.19, 0.12], [0.3, 0.235, 0.075, 0.05], [-0.42, 0.355, 0.17, 0.065], [0.1, 0.4, 0.13, 0.062], [0.42, 0.4, 0.14, 0.07], [-0.13, 0.43, 0.12, 0.042], [0.62, 0.3, 0.13, 0.08], [-0.75, 0.22, 0.16, 0.09], [0.27, 0.455, 0.16, 0.03], [-0.36, 0.465, 0.2, 0.034], [0.8, 0.45, 0.2, 0.04], [-0.95, 0.42, 0.2, 0.06]] as const;

/** How thick the clouds are at a point, 0 for open sky, and how much of the light from above reaches it. */
function cumulus(x: number, y: number, t: number): [number, number] {
  let thick = 0;
  let lit = 0;
  for (const [hx, hy, w, h] of HEAPS) {
    const u = wrap((x - hx - t * (0.014 + 0.17 * h) + 1.3) / 2.6) * 2.6 - 1.3; // each drifts at its own pace and comes round again
    if (Math.abs(u) > w * 1.35 || y < hy - h * 1.5 || y > hy + h * 0.4) continue;
    const v = (y - hy) / h;
    const mass = 1 - (u / w) ** 2 - (v > 0 ? (v * 3) ** 2 : v * v * 0.9);
    if (mass + 0.68 <= thick) continue; // no puff could show here
    const puff = noise(u * 26 + hx * 90, y * 30) * 0.6 + noise(u * 60 + hx * 90, y * 66) * 0.4; // travels with the cloud
    const body = mass + (puff - 0.55) * 1.5;
    if (body <= thick) continue;
    thick = body;
    lit = clamp(0.3 - v * 0.75 + (puff - 0.5) * 0.9 - (u / w) * 0.12);
  }
  return [smooth(0, 0.3, thick), lit];
}

const inGlass = (x: number, y: number) => {
  // the corners are rounded and the top edge bows, as a tube's do
  const u = Math.abs((x - (GLASS[0] + GLASS[2]) / 2) / ((GLASS[2] - GLASS[0]) / 2));
  const top = GLASS[1] + 0.006 * u * u;
  return u < 1 - 0.02 * (1 - clamp((y - top) / 0.02)) && y > top && y < GLASS[3];
};

const monitorSet = fixed((g) => {
  const cx = (GLASS[0] + GLASS[2]) / 2;
  area(g, -g.half, g.half, SHORE - 0.02, g.base, (x, y, i) => {
    const edge = SHORE + 0.012 * noise(x * 40, 3) - 0.012 * rand(Math.floor(x / g.ux) + 5) ** 3;
    if (y < edge) return;
    const leaf = noise(x * 70, y * 52) * 0.65 + g.grain[i]! * 0.35;
    const hollow = noise(x * 15 + 4, y * 19);
    const green = mix([0.1, 0.42, 0.16], [0.56, 0.9, 0.3], smooth(0.25, 0.8, leaf));
    put(g, i, green, 0.02 + 0.035 * leaf, g.grain[i]! > 0.62 ? LEAF : leaf > 0.55 ? RISE : FALL, (0.16 + 1.2 * leaf ** 1.5) * (0.4 + 0.9 * hollow));
    tone(g, i, inGlass(x, y) ? [0.1, 0.26, 0.05] : [0.01, 0.025, 0.02], 0.4 + hollow);
    // the glass throws its daylight forward and down, a third of it from each third of the picture; what is behind the case stays dark
    const dy = y - 0.72;
    const [a, b, c] = [-0.12, 0, 0.12].map((n) => (0.56 * smooth(-0.2, 0.1, dy) + 0.075) / (1 + (dist(Math.max(0, Math.abs(x - cx - n) - 0.05), dy * 0.8) / 0.2) ** 2) ** 1.2);
    reach(g, i, a!, b, c);
  });
});

/** A computer left in a meadow at night. Its screen shows the same meadow by day, and that daylight is the only light the real flowers get: the shadow of a cloud crosses the meadow in the glass, then the flowers in front of it. */
function monitor(g: Grid, t: number): void {
  monitorSet(g);
  const on = smooth(0.15, 1, t); // the tube warms up
  // how much sun gets past the clouds, along the glass
  const sun = Float32Array.from({ length: 25 }, (_, c) => {
    let open = 0;
    for (const y of [0.35, 0.38, 0.41, 0.44, 0.465]) open += 1 - cumulus(GLASS[0] + (c / 24) * (GLASS[2] - GLASS[0]), y, t)[0];
    return 0.28 + 0.82 * smooth(0.4, 0.95, open / 5);
  });
  const sunAt = (x: number) => {
    const c = clamp((x - GLASS[0]) / (GLASS[2] - GLASS[0])) * 23.99;
    const n = Math.floor(c);
    return sun[n]! + (sun[n + 1]! - sun[n]!) * (c - n);
  };
  const thirds = [-0.1, 0.016, 0.13].map((x) => (0.12 + 0.88 * on) * sunAt(x));
  const day = (thirds[0]! + thirds[1]! + thirds[2]!) / 3;
  const white: Rgb = [0.95, 1, 0.92];
  kindle(g, mix([0, 0, 0], white, thirds[0]!), mix([0, 0, 0], white, thirds[1]!), mix([0, 0, 0], white, thirds[2]!));

  // the sky: midnight outside the glass, noon inside it
  area(g, -g.half, g.half, g.top, SHORE + 0.02, (x, y, i) => {
    if (g.set[i] !== AIR) return;
    const lit = inGlass(x, y);
    const [cloudy, crown] = cumulus(x, y, t);
    const q = clamp((y - g.top) / (SHORE - g.top));
    if (lit) {
      const blue = mix([0.12, 0.42, 0.86], [0.5, 0.78, 0.98], smooth(0.62, 1, q));
      const tint = mix(blue, mix([0.5, 0.64, 0.8], [1, 1, 0.98], crown), cloudy);
      put(g, i, tint, 0.42 + 0.4 * cloudy * crown + 0.12 * g.grain[i]!, cloudy > 0.4 ? PETAL : BAR);
      return tone(g, i, tint, 0.55 + 0.35 * cloudy * crown);
    }
    const near = Math.exp(-((Math.max(0, Math.abs(x - 0.016) - 0.23) / 0.12) ** 2) - (Math.max(0, 0.29 - y) / 0.09) ** 2); // a little of the glow gets onto the clouds behind
    const tint = mix([0.14, 0.24, 0.46], [0.56, 0.66, 0.88], cloudy * crown);
    put(g, i, tint, (0.08 + 0.4 * cloudy * (0.2 + 0.8 * crown)) * (0.7 + 0.5 * g.grain[i]!) * (0.75 + 0.7 * near * day), cloudy > 0.4 ? PETAL : SPARK);
    tone(g, i, tint, 0.1 + 0.1 * cloudy * crown);
  });
  for (let i = 0; i < 90 * g.half; i++) {
    const x = (rand(i + 0.3) * 2 - 1) * g.half;
    const y = g.top + rand(i + 0.7) * (SHORE - 0.06 - g.top);
    if (!inGlass(x, y) && cumulus(x, y, t)[0] < 0.2) dot(g, x, y, [0.86, 0.92, 1], 0.4 + 0.5 * Math.sin(t * 1.1 + i) ** 2, SPARK);
  }

  // wind over the leaves: it leans them and turns their pale side up. Behind the glass the clouds' shadows lie on them too, slanting toward us
  const wind = windAt(g, t);
  area(g, -g.half, g.half, SHORE, g.base, (x, y, i) => {
    if (g.set[i] === BAR || g.set[i] === BALL || g.set[i] === AIR) return;
    const air = wind[i % g.cols]! * (0.5 + noise(x * 16 - t * 2.4, y * 14));
    if (air > 0.4) g.set[i] = RISE;
    const lit = 0.66 + 0.4 * noise(x * 5 - t * 0.4, y * 7) + 0.75 * air;
    const noon = inGlass(x, y) ? 1.12 * sunAt(x - (y - SHORE) * 0.35) : 0;
    for (let k = 0; k < 3; k++) g.light[i * 3 + k] = (noon ? noon * white[k]! : g.light[i * 3 + k]!) * lit;
  });

  const flowers = (front: boolean) => {
    for (const [fx, fy, size, kind] of FLOWERS) {
      if (fy > 0.735 !== front || Math.abs(fx) > g.half + size) continue;
      const air = wind[Math.min(g.cols - 1, Math.max(0, Math.floor(g.cols / 2 + fx / g.ux)))]!;
      const sway = (0.021 * air + (0.0025 + 0.005 * air) * Math.sin(t * (2.6 + 2 * rand(fx)) + fx * 40)) * (size / 0.03) ** 0.6; // it bows to the gust, then springs back
      const x = fx + sway;
      const y = fy + 5 * sway * sway;
      if (size > 0.017) trace(g, size * 2.4, (q) => [x + (fx - x) * q ** 0.7, y + size * 2.2 * q], (px, py) => dot(g, px, py, [0.4, 0.75, 0.3], 0.03, POST, 0.75));
      const petal = PETALS[kind]!;
      const at = cellAt(g, x, y);
      if (at < 0) continue;
      if (size < 0.011) {
        for (const n of size > 0.007 ? [0, 1] : [0]) dot(g, x + n * g.ux, y, petal, 0.07, PETAL, 1.1);
        continue;
      }
      const rays = kind === 0 ? 9 : 7;
      area(g, x - size, x + size, y - size, y + size, (px, py, i) => {
        const dx = (px - x) / size;
        const dy = (py - y) / (size * 0.82); // seen a little from the front
        const d = dist(dx, dy);
        if (d > 1) return;
        const a = Math.atan2(dy, dx) + fx * 9 + sway * 8;
        const ray = Math.abs(Math.sin((a * rays) / 2));
        const heart = d < 0.27;
        if (!heart && ray < 0.36 + 0.6 * smooth(0.55, 1, d) ** 2) return d < 0.8 ? put(g, i, petal, 0, SPARK, 0.12) : undefined; // the gap between two petals
        const rgb: Rgb = heart ? [1, 0.72, 0.1] : mix(petal, [1, 1, 1], 0.25 * smooth(1, 0.4, d));
        put(g, i, rgb, 0.05, heart ? BALL : PETAL, (heart ? 0.95 : 0.5 + 0.4 * ray) * (1 - 0.3 * dy));
        tone(g, i, rgb, 0.02);
      });
    }
  };
  flowers(false);

  // the case: warm plastic, brightest round the glass
  area(g, CASE[0] - 0.01, CASE[2] + 0.01, CASE[1] - 0.01, 0.81, (x, y, i) => {
    if (inGlass(x, y)) return;
    const u = (x - CASE[0]) / (CASE[2] - CASE[0]);
    const v = (y - CASE[1]) / (CASE[3] - CASE[1]);
    const plastic: Rgb = [0.93, 0.92, 0.8];
    if (v > 1) {
      // the foot, and the neck under it
      if (y < 0.765 - 0.01 * (1 - u) && u > 0.05 && u < 0.97) put(g, i, plastic, y > 0.752 ? 0.1 : 0.2 + 0.1 * day, y > 0.752 ? UNDER : AIR);
      else if (y >= 0.755 && y < 0.8 && u > 0.2 && u < 0.79) put(g, i, plastic, 0.09 + 0.05 * g.grain[i]!, AIR);
      else return;
      return tone(g, i, [0.2, 0.2, 0.16], 0.25);
    }
    const r = 0.03; // rounded corners
    const ex = Math.max(0, r - Math.min(u, 1 - u) * (CASE[2] - CASE[0]));
    const ey = Math.max(0, r - Math.min(v, 1 - v) * (CASE[3] - CASE[1]));
    if (u < 0 || u > 1 || v < 0 || dist(ex, ey) > r) return;
    const gap = Math.max(GLASS[0] - x, x - GLASS[2], GLASS[1] - y, y - GLASS[3]); // the bevel falls in toward the glass
    const bevel = gap < 0.011;
    const lip = bevel ? (y > GLASS[3] ? 1.05 : y < GLASS[1] ? 0.3 : 0.62) * day : 0.3 + 0.3 * day * Math.exp(-gap / 0.03) - 0.06 * v;
    const rim = Math.min(u * 0.46, v * 0.43, (1 - u) * 0.46) < 0.006 ? 0.12 : 0;
    put(g, i, bevel ? mix(plastic, [0.72, 0.9, 1], 0.4) : plastic, lip + rim, bevel ? (y > GLASS[3] || y < GLASS[1] ? BAR : POST) : AIR);
    tone(g, i, plastic, 0.07 + 0.16 * lip);
  });
  // the picture opens from a line across the middle of the tube
  const open = smooth(0.1, 0.65, t) * 0.17;
  if (open < 0.17)
    area(g, GLASS[0], GLASS[2], GLASS[1], GLASS[3], (x, y, i) => {
      if (!inGlass(x, y)) return;
      const off = Math.abs(y - 0.5) - open;
      if (off <= 0) return;
      put(g, i, [0.6, 0.85, 1], 0.07 + 0.9 * Math.exp(-off / 0.008), BAR);
      tone(g, i, [0.12, 0.2, 0.26], 0.35);
    });
  dot(g, CASE[2] - 0.055, 0.742, [0.4, 1, 0.5], 0.8 + 0.3 * Math.sin(t * 2), SNOW);
  flowers(true);
  // seeds on the air, seen only while they are in front of the light
  for (let i = 0; i < 46; i++) {
    const x = -0.55 + 1.15 * wrap(rand(i + 0.2) + t * (0.012 + 0.02 * rand(i + 0.6)));
    const y = 0.84 - 0.42 * wrap(rand(i + 0.8) + t * 0.011) + 0.02 * Math.sin(t * 0.8 + i * 3);
    if (y > 0.7) dot(g, x, y, [1, 1, 0.9], 0, SPARK, 1.7);
  }
}

// ---------------------------------------------------------------- knight

const RIDGE = 0.27; // where the flower field ends
/** The top of the field, which climbs to the left. */
const brow = (x: number) => RIDGE + 0.03 * smooth(-0.1, 0.6, x) - 0.075 * smooth(0, -0.9, x);
/** The armour is drawn in a measure of its own, 413 to the scene's height. */
const plate = (x: number, y: number): Point => [(x + 0.03) * 413 + 367, y * 413];

/** Plates from the back to the front: outline, how strongly it bulges, and its tint. */
const STEEL: Rgb = [0.74, 0.82, 0.95];
const PLATES: [Point[], number, Rgb][] = [
  // the cloth and the far leg, running out of the picture
  [[[545, 266], [600, 256], [640, 254], [700, 261], [760, 266], [860, 280], [860, 318], [735, 300], [640, 312], [590, 304]], 18, [0.62, 0.5, 0.3]],
  [[[700, 268], [735, 262], [790, 268], [880, 284], [880, 330], [790, 322], [715, 300]], 16, STEEL],
  // the far arm and its cuff
  [[[455, 212], [472, 197], [492, 196], [516, 204], [548, 230], [546, 250], [516, 256], [492, 244], [468, 236]], 12, STEEL],
  // mail under the plate
  [[[466, 290], [500, 258], [545, 262], [578, 276], [572, 296], [530, 306], [486, 304]], 14, [0.6, 0.64, 0.7]],
  // breast, then the collar over it
  [[[352, 200], [384, 190], [420, 192], [458, 208], [488, 230], [505, 256], [500, 276], [470, 292], [436, 296], [408, 278], [388, 246], [366, 218]], 30, STEEL],
  [[[262, 232], [286, 212], [322, 194], [352, 186], [392, 186], [420, 194], [386, 202], [350, 208], [316, 222], [284, 246]], 9, STEEL],
  // the near shoulder, and the bands of the upper arm
  [[[258, 254], [270, 230], [302, 212], [346, 203], [382, 204], [388, 214], [352, 230], [332, 246], [318, 272], [286, 288], [266, 276]], 20, STEEL],
  [[[270, 274], [288, 250], [332, 234], [356, 240], [374, 262], [368, 286], [352, 304], [330, 318], [300, 308], [280, 294]], 22, STEEL],
  // elbow and forearm
  [[[404, 292], [440, 281], [500, 296], [560, 304], [604, 310], [610, 322], [596, 344], [540, 346], [474, 340], [424, 330], [402, 316]], 15, STEEL],
  [[[340, 306], [352, 280], [378, 262], [402, 262], [414, 278], [406, 300], [396, 322], [402, 344], [382, 356], [356, 348], [342, 330]], 17, STEEL],
  // the hand at rest
  [[[506, 240], [530, 230], [552, 234], [566, 254], [567, 268], [560, 274], [552, 262], [549, 274], [541, 275], [536, 262], [530, 272], [522, 270], [518, 258], [508, 254]], 7, STEEL],
  // the helmet, and the visor over it
  [[[218, 186], [221, 164], [234, 146], [254, 136], [280, 135], [306, 138], [322, 148], [336, 172], [341, 185], [318, 194], [296, 204], [278, 220], [262, 236], [240, 228], [224, 210]], 34, STEEL],
  [[[258, 184], [276, 160], [298, 144], [314, 139], [326, 152], [341, 184], [316, 192], [290, 200], [272, 206]], 16, [0.82, 0.88, 0.98]],
];
/** The dark slits of the visor, where the light gets out: two ends each. */
const SLITS = [[299, 158, 306, 178], [305, 153, 313, 175], [311, 149, 320, 172], [317, 148, 326, 168]] as const;
/** Flowers from the far edge of the field to the nearest ones, which are few enough to see whole: x, y, size, hue. */
const BLOOMS = Array.from({ length: 3000 }, (_, i) => {
  const x = (rand(i + 0.57) * 2 - 1) * 1.15;
  if (i > 2880) return [x, 0.82 + 0.25 * rand(i + 0.21), 0.034 + 0.024 * rand(i + 0.13), rand(i + 0.77)] as const;
  const q = 0.76 * rand(i + 0.21) ** 1.6;
  return [x, brow(x) + 0.014 + 0.82 * q, 0.004 + 0.03 * q ** 1.5 * (0.6 + 0.7 * rand(i + 0.13)), rand(i + 0.77)] as const;
}).sort((a, b) => a[1] - b[1]);
const HEART: Point = [-0.05, 0.6]; // where the light in the armour sits

const knightSet = fixed((g) => {
  area(g, -g.half, g.half, g.top, RIDGE + 0.05, (x, y, i) => {
    // the end of a pink evening
    const q = clamp((y - g.top) / (RIDGE - g.top));
    const streak = noise(x * 1.7 + y * 2 + 4, y * 26) * 0.6 + noise(x * 5, y * 58) * 0.4;
    const tint = mix(mix([0.62, 0.34, 0.5], [1, 0.52, 0.52], smooth(0.1, 0.9, q)), [1, 0.7, 0.56], 0.7 * smooth(0.5, 0.8, streak));
    put(g, i, tint, (0.16 + 0.34 * smooth(0.42, 0.8, streak)) * (0.6 + 0.7 * g.grain[i]!), streak > 0.55 ? BAR : AIR);
    const air = 0.14 + 0.24 * streak + 0.14 * q;
    // two ranges of hills, then the rock with the castle on it
    const far = RIDGE - 0.03 - 0.05 * noise(x * 4.2 + 1, 2) - 0.02 * noise(x * 13, 6);
    const mid = RIDGE + 0.004 - 0.05 * noise(x * 3.1 + 7, 5) - 0.09 * smooth(-0.55, -1, x);
    const rock = RIDGE + 0.03 - 0.115 * Math.exp(-(((x - 0.46) / 0.13) ** 2)) - 0.02 * noise(x * 26, 8);
    const hill = Math.max(smooth(far - 0.008, far + 0.008, y) * 0.5, smooth(mid - 0.008, mid + 0.008, y) * 0.75, smooth(rock - 0.006, rock + 0.006, y));
    if (y > Math.min(far, mid, rock)) put(g, i, mix([0.7, 0.42, 0.46], [0.3, 0.18, 0.26], hill), 0.16 - 0.07 * hill + 0.06 * g.grain[i]!, LEAF);
    tone(g, i, mix([tint[0] * air, tint[1] * air, tint[2] * air], [0.06, 0.03, 0.055], hill), 1);
  });
  // the castle
  for (const [cx, wide, tall, roof] of [[0.46, 0.017, 0.085, 0.045], [0.436, 0.011, 0.075, 0.03], [0.485, 0.012, 0.06, 0.03], [0.41, 0.012, 0.045, 0.02], [0.51, 0.02, 0.035, 0.012], [0.385, 0.01, 0.026, 0.02], [0.54, 0.01, 0.03, 0.022], [0.46, 0.09, 0.022, 0]] as const) {
    const foot = 0.2 + 0.4 * (cx - 0.46) ** 2 * 10;
    area(g, cx - wide, cx + wide, foot - tall - roof, foot + 0.02, (x, y, i) => {
      const cap = (foot - tall - y) / Math.max(0.001, roof);
      if (Math.abs(x - cx) > wide * (cap > 0 ? 1 - cap : 1) * 0.72) return;
      put(g, i, [0.62, 0.36, 0.46], 0.12 + 0.06 * g.grain[i]!, POST);
      tone(g, i, [0.045, 0.022, 0.042], 1);
    });
  }
  // the field under the flowers
  area(g, -g.half, g.half, RIDGE - 0.08, g.base, (x, y, i) => {
    if (y < brow(x) + 0.014 * noise(x * 9, 9)) return;
    const stalk = noise(x * 80, y * 26) * 0.6 + g.grain[i]! * 0.4;
    put(g, i, mix([0.2, 0.3, 0.2], [0.62, 0.5, 0.36], stalk), 0.012 + 0.025 * stalk, g.grain[i]! > 0.6 ? LEAF : stalk > 0.5 ? RISE : FALL, 0.1 + 0.5 * stalk);
    tone(g, i, [0.05, 0.018, 0.07], 0.7);
  });
  // how far the light in the armour carries over the ground, and how long it takes to get there
  area(g, -g.half, g.half, g.top, g.base, (x, y, i) => {
    const along = Math.max(0, Math.abs(x - 0.06) - 0.34);
    const d = dist(along, (y - HEART[1]) * (y > HEART[1] ? 0.8 : 1.5));
    reach(g, i, 1.25 / (1 + (d / 0.33) ** 2) ** 1.4, d);
  });
});

const steelSet = new WeakMap<Grid, { at: number[]; lit: Float32Array; full: Float32Array; rgb: Rgb[]; edge: Uint8Array }>();

/** The armour, worked out once: which cells it covers, and how each plate takes the light with the chest at rest and at its fullest, when the shine has slid along it. */
function armour(g: Grid) {
  const had = steelSet.get(g);
  if (had) return had;
  const lit = new Float32Array(g.cols * g.rows);
  const full = new Float32Array(g.cols * g.rows);
  const edge = new Uint8Array(g.cols * g.rows);
  const rgb: Rgb[] = [];
  const at = new Set<number>();
  PLATES.forEach(([shape, bulge, tint], n) => {
    const xs = shape.map((p) => (p[0] - 367) / 413 - 0.03);
    const ys = shape.map((p) => p[1] / 413);
    area(g, Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), (x, y, i) => {
      const [px, py] = plate(x, y);
      const deep = within(shape, px, py);
      if (deep <= 0) return;
      // the plate is a dome: flat in the middle, falling away toward its edge
      const fall = 1 - Math.min(1, deep / bulge);
      const nx = (within(shape, px - 1.5, py) - within(shape, px + 1.5, py)) * 0.33 * fall;
      const ny = (within(shape, px, py - 1.5) - within(shape, px, py + 1.5)) * 0.33 * fall;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      at.add(i);
      rgb[i] = tint;
      edge[i] = deep < 2.8 ? 1 : 0;
      for (const [into, facing] of [[lit, -0.34 * nx - 0.72 * ny + 0.6 * nz], [full, -0.14 * nx - 0.76 * ny + 0.63 * nz]] as const) {
        let v = 0.1 + 0.42 * Math.max(0, facing) ** 1.6 + 0.85 * Math.max(0, facing) ** 14 + 0.16 * smooth(0.5, 1, ny) * fall; // sky, a hard shine, and the flowers' light coming back up
        if (n === 7) v *= 0.3 + 0.95 * smooth(0, 0.35, wrap((px * 0.42 + py * 0.9) / 14)) * (1 - 0.35 * wrap((px * 0.42 + py * 0.9) / 14)); // overlapping bands
        if (n === 3) v = (Math.floor(px / 3.4) + Math.floor(py / 3.4)) % 2 ? 0.1 : 0.3; // rings of mail
        if (n === 0) v = 0.12 + 0.75 * noise(px * 0.05 + py * 0.05, py * 0.16) ** 2 * (0.3 + 0.7 * facing); // folds
        if (n === 4) v *= 0.7 + 0.6 * smooth(0.35, 0.75, noise(px * 0.03 + 3, py * 0.045 + px * 0.01)); // a dull shine
        if (n === 11) {
          const hinge = dist(px - 243, py - 196);
          v += 0.3 * smooth(3, 0.5, Math.abs(hinge - 13)) - 0.12 * smooth(12, 6, hinge);
        }
        if (n === 10) v *= 0.45 + 0.75 * smooth(0.1, 0.45, wrap((px * 0.55 - py * 0.4) / 9)); // fingers
        into[i] = v;
      }
    });
  });
  const made = { at: Array.from(at), lit, full, rgb, edge };
  steelSet.set(g, made);
  return made;
}

/** Seconds into a breath. No two are quite as long. */
const breathClock = (t: number) => wrap((t + 0.7 * Math.sin(t * 0.31)) / 6.4) * 6.4;
/** How deep the light in the armour is breathing: a slow rise, a slower fall, and a rest before the next. */
export function breathAt(t: number): number {
  const s = breathClock(t);
  return s < 2.3 ? smooth(0, 2.3, s) : 1 - smooth(2.6, 5.2, s);
}

/** A knight asleep in a field of flowers. The light is inside the armour: with every breath it wells up through the visor and the seams, and runs out over the flowers. */
function knight(g: Grid, t: number): void {
  knightSet(g);
  const breath = breathAt(t);
  const pale: Rgb = [0.86, 0.92, 1];
  for (let i = 0; i < g.light.length; i += 3) {
    const lit = g.light[i]! * (0.3 + 0.95 * breathAt(t - g.light[i + 1]! * 1.5)); // the swell reaches far flowers later
    for (let k = 0; k < 3; k++) g.light[i + k] = pale[k]! * lit;
  }

  const gusts = windAt(g, t);
  const wind = (x: number, y: number) => 0.7 * (noise(x * 4 - t * 0.5, y * 6 + 3) - 0.5) + gusts[Math.min(g.cols - 1, Math.max(0, Math.floor(g.cols / 2 + x / g.ux)))]! * (0.8 + 0.25 * Math.sin(t * 5 + x * 60));
  const flowers = (front: boolean) => {
    for (const [fx, fy, size, hue] of BLOOMS) {
      const ahead = fy > 0.8 - 0.06 * smooth(0, -0.3, fx) - 0.1 * smooth(0.45, 0.6, fx);
      if (ahead !== front || Math.abs(fx) > g.half + size) continue;
      const air = wind(fx, fy);
      const x = fx + air * (0.002 + 0.5 * size);
      const at = cellAt(g, x, fy);
      if (at < 0) continue;
      const petal = mix(mix([0.6, 0.28, 0.92], [0.95, 0.4, 0.84], hue), [0.34, 0.28, 0.9], smooth(0.8, 1, hue));
      if (size < 0.0075) {
        for (let n = 0; n < 1 + size * 300; n++) dot(g, x + 2.4 * size * (rand(fx * 57 + n) - 0.5), fy + 2 * size * (rand(fx * 83 + n) - 0.5), petal, 0.13, PETAL, 0.5 + 0.6 * rand(fx * 99 + n) + 0.3 * air);
        continue;
      }
      const turn = hue * 9 + 0.6 * air;
      area(g, x - size, x + size, fy - size, fy + size, (px, py, i) => {
        const dx = (px - x) / size;
        const dy = (py - fy) / (size * 0.75);
        const d = dist(dx, dy);
        if (d > 1) return;
        const ray = Math.abs(Math.cos((Math.atan2(dy, dx) + turn) * 2.5)); // five petals
        if (d > 0.26 && ray < 0.2 + d * 0.62) return d < 0.94 ? (put(g, i, petal, 0.01, SPARK, 0.04), tone(g, i, petal, 0.006)) : undefined; // dark between the petals
        put(g, i, d < 0.24 ? [1, 0.84, 0.6] : mix(petal, [1, 0.8, 1], 0.3 * (1 - d)), 0.1, PETAL, (0.5 + 0.55 * ray) * (1.1 - 0.35 * d) * (1 + 0.35 * air));
        tone(g, i, petal, 0.02);
      });
    }
  };
  flowers(false);

  // the armour: the evening on its upper edges, and its own light through it
  const { at, lit, full, rgb, edge } = armour(g);
  const leak: Rgb = [0.9, 0.97, 1];
  for (const i of at) {
    const y = g.top + (Math.floor(i / g.cols) + 0.5) * g.uy;
    const x = ((i % g.cols) + 0.5 - g.cols / 2) * g.ux;
    const [px, py] = plate(x, y);
    const v = (lit[i]! + (full[i]! - lit[i]!) * breath) * (0.86 + 0.28 * g.grain[i]!);
    const inner = Math.exp(-(((px - 318) / 120) ** 2) - ((py - 215) / 90) ** 2);
    if (edge[i]) put(g, i, leak, 0.05 + (0.1 + 0.75 * inner) * breath * g.grain[i]!, SPARK); // every seam lets a little out
    else put(g, i, mix(rgb[i]!, [1, 0.7, 0.66], 0.25 * smooth(330, 160, py)), v * (0.62 + (0.3 + 0.4 * inner) * breath), PETAL);
    tone(g, i, rgb[i]!, 0.015 + v * (0.16 + 0.16 * breath));
  }
  // light through the slits
  for (const [ax, ay, bx, by] of SLITS)
    trace(g, 0.06, (q) => [(ax + (bx - ax) * q - 367) / 413 - 0.03, (ay + (by - ay) * q) / 413], (x, y) => dot(g, x, y, leak, 0.7 + 1.9 * breath, SNOW));
  cloud(g, -0.155, 0.4, 0.13, leak, 0.05 + 0.28 * breath);
  cloud(g, 0.02, 0.56, 0.5, [0.5, 0.46, 0.8], 0.03 + 0.08 * breath);
  // the breath itself, a wisp from the visor in the cool air
  const out = (breathClock(t) - 2.5) / 3.4;
  if (out > 0 && out < 1) for (let k = 0; k < 4; k++) cloud(g, -0.13 + (0.05 + 0.035 * k) * out, 0.35 - (0.05 + 0.03 * k) * out, 0.03 + 0.06 * out, [0.8, 0.86, 1], 0.13 * Math.sin(out * Math.PI) * (1 - 0.18 * k));
  flowers(true);

  // petals on the wind, bright only while they are over the light
  for (let i = 0; i < 90; i++) {
    const q = wrap(rand(i + 0.4) + t * (0.02 + 0.03 * rand(i + 0.2)));
    const x = (wrap(rand(i + 0.7) + t * 0.018) * 2 - 1) * (g.half + 0.1);
    const y = RIDGE + 0.62 * q - 0.05 * Math.sin(t * 0.9 + i * 2);
    dot(g, x, y, i % 3 ? [1, 0.62, 0.9] : [1, 0.9, 0.96], 0.12, i % 2 ? PETAL : SPARK, 1.5);
  }
}

// ---------------------------------------------------------------- crossing

const LAMP: Point = [0.045, 0.45]; // the middle of the signal's head
const KERB = 0.79;
const ROAD = 0.84;
const LEAD = 5.1; // how far into its round the signal starts, so that the first change comes a second and a half in
const signalClock = (t: number) => wrap((t + LEAD) / 16) * 16;
/** How red and how blue-green the signal is, 0–1, and how much of its walking time is left. One colour rises as the other sinks, and it blinks slowly before it turns back. */
export function signalAt(t: number): [number, number, number] {
  const s = signalClock(t);
  const go = smooth(6.7, 7.1, s) * (1 - smooth(14.6, 15, s));
  const blink = s > 11.6 && s < 14.6 ? 0.65 + 0.35 * Math.cos((s - 11.6) * TAU) : 1; // once a second, and never quite out
  return [1 - smooth(6.6, 7, s) + smooth(14.7, 15.1, s), go * blink, s > 7 && s < 14.8 ? 1 - (s - 7) / 7.8 : 0];
}

/** The figure in the lens at a point of it, -1 to 1 each way: standing, or `step` radians into a walk. 1 on the near limbs and the body, less on the limbs behind. */
function walker(u: number, v: number, step?: number): number {
  if (step === undefined)
    return dist(u, v + 0.64) < 0.2 || rod(u, v, 0, -0.26, 0, 0.08) < 0.23 || rod(Math.abs(u), v, 0.36, -0.3, 0.38, 0.12) < 0.08 || rod(Math.abs(u), v, 0.13, 0.2, 0.15, 0.84) < 0.1 ? 1 : 0;
  const bob = 0.05 * Math.cos(step * 2);
  if (dist(u + 0.06, v + 0.64 - bob) < 0.2 || rod(u, v, -0.03, -0.3 + bob, 0, 0.12) < 0.17) return 1;
  for (const [side, tint] of [[1, 1], [-1, 0.45]] as const) {
    const swing = -side * Math.sin(step);
    const lift = Math.max(0, side * -Math.cos(step)); // the foot that is coming forward is off the ground
    const knee = [0.24 * swing - 0.2 * lift, 0.48 - 0.05 * lift] as const;
    if (Math.min(rod(u, v, 0, 0.14, ...knee), rod(u, v, ...knee, 0.52 * swing + 0.08 * lift, 0.86 - 0.16 * lift)) < 0.1) return tint;
    if (rod(u, v, -0.02, -0.28, -0.42 * swing, 0.08) < 0.075) return tint;
  }
  return 0;
}

const crossingSet = fixed((g) => {
  const [lx, ly] = LAMP;
  // the wall, with the last sun lying across it in long hard shapes
  area(g, -g.half, g.half, g.top, KERB, (x, y, i) => {
    const px = x * 1000 + 333; // the photograph's own measure
    const py = y * 1000;
    let sun = 0;
    sun = Math.max(sun, smooth(4, -14, Math.abs(px - 100) - 34) * smooth(-10, 14, py + px * 0.75 - 190) * smooth(10, -10, py - 250 + (px - 100) * 0.8));
    sun = Math.max(sun, smooth(6, -10, Math.abs(px - 92) - 26) * smooth(-10, 10, py + px * 0.75 - 470) * smooth(12, -10, py - 540 + (px - 92) * 0.7));
    sun = Math.max(sun, smooth(6, -10, Math.abs(px - 92) - 28) * smooth(-10, 10, py + px * 0.8 - 750));
    sun = Math.max(sun, smooth(170, 190, px) * smooth(382, 372, px) * smooth(-30, 40, py - 60 + (px - 190) * 0.05));
    sun = Math.max(sun, smooth(392, 408, px) * smooth(524, 512, px) * smooth(126, 142, py) * smooth(12, -14, py - 306 + (px - 395) * 0.72));
    sun = Math.max(sun, smooth(392, 408, px) * smooth(524, 512, px) * smooth(404, 420, py) * smooth(12, -14, py - 588 + (px - 395) * 0.76));
    sun = Math.max(sun, smooth(380, 440, px) * smooth(14, -14, py + (px - 380) * 1.4 - 70));
    sun = Math.max(sun, smooth(26, 18, dist(px - 508, py - 328)));
    const grit = 0.62 + 0.5 * g.grain[i]! + 0.3 * (noise(x * 60, y * 90) - 0.5);
    const joint = Math.min(Math.abs(py - 158 + px * 0.012), Math.abs(py - 446));
    const base = py > 738 ? 0.45 : 1;
    const stucco = (joint < 4.5 ? 0.35 : 1) * grit * base;
    put(g, i, [0.96, 0.84, 0.62], (0.035 + 0.2 * sun) * stucco, joint < 4.5 ? UNDER : AIR, 0.95 * stucco, [0.95, 0.93, 0.88]);
    tone(g, i, [0.95, 0.74, 0.44], (0.02 + 0.075 * sun) * base);
    const d = dist(x - lx, y - ly);
    reach(g, i, 0.95 / (1 + (dist(x - lx, y - ly + 0.055) / 0.22) ** 2) ** 1.25, 0.95 / (1 + (dist(x - lx, y - ly - 0.055) / 0.22) ** 2) ** 1.25, d);
  });
  // windows
  for (const wx of [45, 193, 720, 868, -103, -251]) for (const wy of [-27, 258, 543, 1])
    if (wy !== 1)
      area(g, (wx - 333) / 1000, (wx - 333 + 62) / 1000, wy / 1000, (wy + 66) / 1000, (x, y, i) => {
        const u = (x * 1000 + 333 - wx) / 62;
        const v = (y * 1000 - wy) / 66;
        if (u < 0 || u > 1 || v < 0 || v > 1) return;
        const frame = Math.min(u, 1 - u) < 0.09 || Math.min(v, 1 - v) < 0.08;
        put(g, i, frame ? [0.92, 0.9, 0.84] : [0.5, 0.46, 0.34], frame ? 0.2 : 0.03 + 0.06 * noise(u * 3 + wx, v * 4), frame ? (Math.min(u, 1 - u) < 0.09 ? POST : BAR) : SPARK, frame ? 1.1 : 0.5 * smooth(1, 0.1, u + v * 0.6));
        tone(g, i, [0.02, 0.018, 0.014], 1);
      });
  // pavement, a strip of raised yellow dots, then the road and its stripes
  area(g, -g.half, g.half, KERB - 0.03, g.base, (x, y, i) => {
    const d = dist((x - lx) * (0.42 / Math.max(0.1, y - 0.62)), (y - KERB) * 1.6);
    const wet = Math.exp(-(((x - lx + 0.03 * (noise(3, y * 60) - 0.5)) / (0.05 + 0.25 * (y - ROAD))) ** 2)) * smooth(ROAD - 0.02, ROAD + 0.03, y) * smooth(1.08, 0.9, y) * (0.25 + 1.1 * noise(x * 26, y * 95)); // a streak of the lamp in the damp road
    const lit = 0.55 / (1 + (d / 0.24) ** 2) + 0.6 * wet;
    reach(g, i, lit, lit, 0.3 + (y - KERB) * 1.2);
    if (y < KERB) return void (put(g, i, [0.5, 0.52, 0.56], 0.05 + 0.03 * g.grain[i]!, BAR, 0.5), tone(g, i, [0.02, 0.02, 0.024], 1));
    if (y < ROAD) {
      const dots = x > -0.04 && y > ROAD - 0.02;
      const brick = (Math.floor(y / 0.012) + Math.floor((x + y) / 0.03)) % 2;
      put(g, i, dots ? [1, 0.78, 0.26] : [0.7, 0.45, 0.32], (dots ? 0.16 : 0.06) * (0.6 + 0.8 * g.grain[i]!), dots ? BALL : brick ? BAR : UNDER, dots ? 1 : 0.6);
      return tone(g, i, [0.05, 0.03, 0.02], 0.7);
    }
    const near = (y - ROAD) / (1 - ROAD);
    const band = Math.log(1 + near * 2.6) * 5; // the stripes grow toward the viewer
    const stripe = wrap(band) < 0.58 && x > -0.08 - 0.2 * near - 0.03 * Math.floor(band);
    put(g, i, stripe ? [0.95, 0.95, 0.92] : [0.34, 0.35, 0.38], (stripe ? 0.17 : 0.03) * (0.7 + 0.6 * g.grain[i]!), stripe ? PETAL : SPARK, stripe ? 1.25 : 0.32);
    tone(g, i, stripe ? [0.06, 0.06, 0.06] : [0.01, 0.01, 0.012], 0.8);
  });
});

/** A pedestrian signal on a quiet street. The whole street is lit by one small lamp: when it changes, the new colour runs out over the wall, the windows and the stripes. */
function crossing(g: Grid, t: number): void {
  crossingSet(g);
  const [lx, ly] = LAMP;
  const red: Rgb = [1, 0.1, 0.12];
  const go: Rgb = [0.16, 0.82, 1];
  for (let i = 0; i < g.light.length; i += 3) {
    const late = g.light[i + 2]! * 0.55; // the change takes a moment to cross the wall
    const [stop, walk] = signalAt(t - late + 16);
    const a = g.light[i]! * stop * 1.15;
    const b = g.light[i + 1]! * walk * 0.95;
    for (let k = 0; k < 3; k++) g.light[i + k] = red[k]! * a + go[k]! * b;
  }
  const [stop, walk, left] = signalAt(t);
  const s = signalClock(t);

  // while the signal is red a car turns behind us: its headlights cross the wall one way, and the shadow of the post goes the other
  const car = (s - 0.4) / 2.6;
  if (car > 0 && car < 1) {
    const cx = (Math.floor((t + LEAD) / 16) % 2 ? 1 : -1) * (2.6 * car - 1.3);
    const cast = (x: number) => x + (x - cx) * 0.3;
    const [post, box] = [cast(-0.153), cast(lx)];
    area(g, cx - 0.75, cx + 0.75, g.top, g.base, (x, y, i) => {
      const wall = y < KERB;
      let lit = 0.62 * Math.exp(-(((x - cx) / 0.3) ** 2) - ((y - (wall ? 0.6 : 0.95)) / (wall ? 0.3 : 0.12)) ** 2);
      if (wall && y > 0.03 && (Math.abs(x - post) < 0.016 || (Math.abs(x - box) < 0.075 && Math.abs(y - ly + 0.05) < 0.125) || (Math.abs(y - 0.28) < 0.009 && (x - post) * (x - box) < 0))) lit *= 0.12;
      for (let k = 0; k < 3; k++) g.light[i * 3 + k]! += [1, 0.88, 0.62][k]! * lit;
    });
  }

  // the post and the arm it carries, dark, with an edge of the lamp's colour
  const metal = (i: number, u: number, own = 0.05) => {
    put(g, i, [0.5, 0.42, 0.34], own + 0.12 * smooth(-0.2, -0.6, u) * smooth(-1, -0.6, u), POST, 2.6 * smooth(0, 0.9, u) + 0.1);
    tone(g, i, [0.012, 0.01, 0.008], 1);
  };
  area(g, -0.17, -0.13, 0.062, KERB + 0.035, (x, y, i) => {
    const wide = y > 0.545 ? 0.0145 : 0.0115;
    const u = (x + 0.153) / wide;
    if (Math.abs(u) <= 1 && y > 0.064) metal(i, u);
  });
  area(g, -0.24, -0.14, g.top, 0.1, (x, y, i) => {
    const u = (x + 0.153 + (0.085 - y) * 0.62) / 0.013;
    if (Math.abs(u) <= 1) put(g, i, [0.6, 0.5, 0.38], 0.1, FALL, 0.4);
  });
  area(g, -0.14, lx + 0.012, 0.322, 0.336, (x, y, i) => (put(g, i, [0.7, 0.62, 0.5], 0.14, BAR, 1), tone(g, i, [0.012, 0.01, 0.008], 1)));
  // the other road's lights, seen from the side
  for (const top of [0.4, 0.452])
    area(g, -0.14, -0.09, top, top + 0.05, (x, y, i) => {
      const v = (y - top) / 0.046;
      if (x < -0.125 ? v < 1.05 : v > 0.1 && v < 0.62 + (-0.09 - x) * 9 && x < -0.094) metal(i, x < -0.125 ? 0.2 : 0.75, 0.04);
    });

  // the signal: two lenses in a dark case with rounded corners
  const W = 0.062;
  const H = 0.118;
  area(g, lx - W - 0.01, lx + W + 0.01, ly - H, ly + H, (x, y, i) => {
    const ax = Math.abs(x - lx);
    const ay = Math.abs(y - ly);
    if (dist(Math.max(0, ax - W + 0.03), Math.max(0, ay - H + 0.03)) > 0.03) return;
    const top = y < ly;
    const cy = ly + (top ? -0.055 : 0.055);
    const u = (x - lx) / 0.047;
    const v = (y - cy) / 0.044;
    tone(g, i, [0.012, 0.01, 0.008], 1);
    if (Math.max(Math.abs(u), Math.abs(v)) > 1 || dist(Math.max(0, Math.abs(u) - 0.75), Math.max(0, Math.abs(v) - 0.75)) > 0.25) return put(g, i, [0.62, 0.52, 0.38], 0.16, ax > W - 0.006 ? POST : ay > H - 0.01 ? BAR : SPARK, 0.7);
    const on = top ? stop : walk;
    const colour = top ? red : go;
    const man = walker(u, v, top ? undefined : 5.6 * (s - 7) + 1.1 * Math.max(0, s - 11.6) ** 2); // it hurries as the time runs out
    // the time left to cross runs down the sides of the green lens
    const bar = !top && Math.abs(u) > 0.84 && Math.abs(v) < 0.8 && (0.8 - v) / 1.6 < left;
    put(g, i, mix(colour, [1, 1, 1], bar ? 1 : man), man || bar ? 0.12 + 1.35 * on * (bar ? 1 : 0.4 + 0.6 * man) : 0.07 + 0.72 * on, man ? SNOW : BALL);
    tone(g, i, colour, 0.04 + 0.8 * on);
  });
  cloud(g, lx, ly - 0.055, 0.2, red, 0.34 * stop);
  cloud(g, lx, ly + 0.055, 0.2, go, 0.3 * walk);

  // moths and dust, seen only near the lamp
  for (let i = 0; i < 34; i++) {
    const a = t * (0.5 + 0.7 * rand(i)) + i * 2.4;
    const r = 0.07 + 0.13 * rand(i + 0.4) + 0.02 * Math.sin(t * 3 + i);
    dot(g, lx + Math.cos(a) * r, ly - 0.02 + Math.sin(a * 1.3) * r * 0.9, [1, 1, 1], 0.02, SPARK, 1.5);
  }
}

// ---------------------------------------------------------------- train

const PANE = [-0.29, 0.352, 0.83] as const; // left edge, top and bottom of the big window
const SPEEDS = { pole: 2.5, near: 1.4, trees: 0.58, mid: 0.05, far: 0.018 };

/** Where the nearest pole is, measured across the window. One comes by every three or four seconds, in at the left and out at the right. */
const poleAt = (t: number) => {
  const k = Math.floor(t / 3.6);
  return (t - 3.6 * k - 0.2 - 1.1 * rand(k + 0.4)) * SPEEDS.pole - 0.42;
};

const inPane = (x: number, y: number) => {
  const r = 0.05;
  const ex = Math.max(0, PANE[0] + r - x);
  return x > PANE[0] && y > PANE[1] && y < PANE[2] && dist(ex, Math.max(0, y - PANE[2] + r)) < r;
};
/** The five small panes over the big window. */
const LIGHTS = [[-0.28, -0.103], [-0.075, -0.05], [-0.022, 0.375], [0.405, 0.487], [0.512, 0.66], [0.69, 1.1], [1.13, 2]] as const;
const inLight = (x: number, y: number) => y > 0.095 && y < 0.298 && LIGHTS.some(([a, b], n) => x > a + (n ? 0 : 0.04 * smooth(0.14, 0.095, y)) && x < b);

const trainSet = fixed((g) => {
  area(g, -g.half, g.half, g.top, g.base, (x, y, i) => {
    if (inPane(x, y) || inLight(x, y)) return;
    // how much of the window each part of the carriage can see
    const dx = Math.max(0, PANE[0] - x);
    const dy = Math.max(0, y - PANE[2], 0.08 - y);
    const see = 1 / (1 + (dist(dx, dy) / 0.17) ** 2);
    reach(g, i, see, 0, 0);
    const wood = 0.62 + 0.5 * g.grain[i]! + 0.35 * (noise(x * 90, y * 6) - 0.5);
    const inFrame = x > PANE[0] - 0.045 && y > 0.06 && y < 0.88;
    if (inFrame) {
      // brass and varnish round the glass: the edges that face it catch the most
      const gap = Math.min(...[-0.012, 0.012].map((s) => (inPane(x + s, y) || inLight(x + s, y) || inPane(x, y + s * 1.6) || inLight(x, y + s * 1.6) ? 0 : 1)));
      put(g, i, gap ? [0.86, 0.5, 0.16] : [1, 0.78, 0.34], 0.03, y > 0.298 && y < 0.352 ? BAR : gap ? LEAF : POST, (gap ? 0.55 : 1.3) * wood);
      return tone(g, i, [0.12, 0.06, 0.015], 0.8);
    }
    const under = y > 0.88;
    put(g, i, under ? [0.6, 0.36, 0.14] : [0.74, 0.46, 0.17], 0.018, under ? BAR : LEAF, (under ? 0.6 : 0.85) * wood);
    tone(g, i, [0.07, 0.036, 0.01], 0.6);
  });
  // two seats, their backs to the wall
  for (const [y0, y1, wide] of [[0.37, 0.612, 0.166], [0.626, 0.845, 0.17], [0.84, 1.3, 0.2]] as const)
    area(g, -g.half, -0.667 + wide + 0.01, y0 - 0.02, Math.min(g.base, y1), (x, y, i) => {
      const u = (x + 0.667) / wide;
      const v = (y - y0) / (y1 - y0);
      const top = 0.12 * u * u; // the back slopes down to the aisle
      if (v < top || u > 1 - 0.12 * (1 - v) ** 3) return;
      const roll = Math.sin(Math.min(1, (v - top) / 0.9) * Math.PI) ** 0.6;
      put(g, i, [0.72, 0.72, 0.36], 0.02, PETAL, (0.75 + 1.4 * smooth(0.1, 0.95, u) ** 1.5) * (0.3 + 0.7 * roll) * (0.75 + 0.5 * noise(x * 50, y * 70)));
      reach(g, i, 0.5 + 0.15 * smooth(0.4, 1, u), 0, 0);
      tone(g, i, [0.035, 0.035, 0.012], 0.5);
    });
  // the rack overhead
  for (const [x0, y0, x1, y1, thick] of [[-0.7, -0.02, -0.37, 0.085, 0.011], [-0.7, 0.05, -0.385, 0.1, 0.005], [-0.62, 0.155, -0.43, 0.128, 0.005]] as const)
    area(g, x0, x1, Math.min(y0, y1) - 0.02, Math.max(y0, y1) + 0.02, (x, y, i) => {
      const off = y - y0 - ((x - x0) / (x1 - x0)) * (y1 - y0);
      if (Math.abs(off) > thick) return;
      put(g, i, [1, 0.78, 0.34], 0.03, y1 > y0 ? FALL : BAR, off < 0 ? 0.7 : 1.7);
    });
});

/** What passes outside at a point of the glass, apart from the poles: its colour, how bright it is, and the character it is drawn with. */
function outside(x: number, y: number, t: number, grain: number): [Rgb, number, number] {
  const v = (y - PANE[1]) / (PANE[2] - PANE[1]);
  // roofs and hedges by the track
  if (v > 0.68) {
    const nx = x - t * SPEEDS.near;
    const block = Math.floor(nx / 1.15);
    const u = nx - block * 1.15 - 0.4 * rand(block + 0.6);
    const eave = 0.7 + 0.1 * rand(block + 0.9);
    const roof = rand(block + 0.31) < 0.62;
    if (roof && v > eave && u > (1 - v) * 0.34 && u < 0.42 + (v - eave) * 0.16) return [[0.66, 0.36, 0.33], 0.32 + 0.16 * (Math.floor((u + (v - 1) * 0.1) / 0.015) % 2 ? 1 : 0), v < eave + 0.03 ? BAR : RISE];
    const top = 0.76 + 0.5 * ((u - (roof ? 0.56 : 0.2)) / (roof ? 0.16 : 0.24)) ** 2 - 0.09 * noise(nx * 34, 5);
    if (v > top) {
      const leaf = noise(nx * 60, y * 60) * 0.6 + grain * 0.4;
      return [mix([0.14, 0.36, 0.16], [0.72, 0.9, 0.36], leaf * smooth(top + 0.2, top, v)), 0.3 + 0.6 * leaf * smooth(top + 0.26, top, v), LEAF];
    }
  }
  // trees behind them, crown over crown, some in blossom; the lowest crown is the nearest
  if (v > 0.55) {
    const nx = x - t * SPEEDS.trees;
    let near = 0;
    let crown: [Rgb, number, number] | undefined;
    for (let n = Math.floor(nx / 0.09) - 1; n <= Math.floor(nx / 0.09) + 2; n++) {
      const wide = 0.075 + 0.05 * rand(n + 0.2);
      const u = (nx - (n + 0.5 * rand(n + 0.7)) * 0.09) / wide;
      if (Math.abs(u) > 1) continue;
      const high = 0.66 + 0.2 * rand(n + 0.45);
      const top = high + 0.16 * (1 - Math.sqrt(1 - u * u)) - 0.05 * noise(nx * 44, n);
      if (v < top || high < near) continue;
      near = high;
      const leaf = noise(nx * 60, y * 60) * 0.55 + grain * 0.45;
      const sun = smooth(top + 0.17, top, v) * (0.7 - 0.3 * u); // lit from the upper left, dark where it meets the next
      const pink = rand(Math.floor(n / 3) + 0.15) > 0.8;
      crown = [pink ? mix([0.72, 0.3, 0.46], [1, 0.72, 0.8], leaf * 0.5 + sun * 0.6) : mix([0.14, 0.36, 0.28], [0.6, 0.84, 0.42], leaf * 0.3 + sun * 0.7), 0.24 + 0.3 * leaf + 0.42 * sun, pink ? BALL : LEAF];
    }
    if (crown) return crown;
  }
  // blocks of flats, two rows deep
  for (const [speed, wide, tall, haze] of [[SPEEDS.mid, 0.17, 0.52, 0], [SPEEDS.far, 0.11, 0.36, 0.5]] as const) {
    const mx = x - t * speed + (haze ? 3 : 0);
    const n = Math.floor(mx / wide);
    const w = wrap(mx / wide);
    const high = rand(n + haze) ** 1.6 * tall + 0.17;
    if (w > 0.86 || 1 - v > high + (w > 0.3 && w < 0.45 ? 0.02 : 0)) continue;
    const pane = Math.abs(wrap(w * 7) - 0.5) < 0.24 && wrap(v * 17) > 0.45;
    const wall = mix([0.92, 0.6, 0.52], [1, 0.8, 0.68], haze + 0.3 * rand(n + 0.5));
    return [pane ? mix([0.62, 0.42, 0.5], wall, haze) : wall, (pane ? 0.44 : 0.62) + haze * 0.2, pane ? SPARK : w < 0.14 ? POST : PETAL];
  }
  // hills, and one tall mountain that never seems to move
  if (v > 0.6 - 0.05 * noise(x * 9, 2)) return [[0.9, 0.72, 0.68], 0.72, AIR];
  const slope = 0.12 + 0.9 * Math.abs(x + 0.27) ** 0.85;
  if (v > slope) return [mix([0.68, 0.58, 0.72], [0.96, 0.8, 0.76], smooth(0.2, 0.6, v)), 0.62 + 0.12 * noise(x * 30 + v * 9, v * 14), v < 0.24 ? RISE : AIR];
  // the sky, and one pink bank of cloud
  const low = v - 0.2;
  const bank = 1 - ((x - 0.33 - t * 0.0012) / 0.3) ** 2 - (low > 0 ? (low * 9) ** 2 : (low * 5.5) ** 2) + (noise(x * 15, y * 24) * 0.6 + noise(x * 34, y * 50) * 0.4 - 0.62) * 2.2;
  return bank > 0 ? [mix([1, 0.56, 0.48], [1, 0.78, 0.6], clamp(0.5 - low * 5 + noise(x * 24, y * 34) * 0.4)), 0.72, AIR] : [[1, 0.9, 0.6], 1, BAR];
}

/** The window of an evening train. The town going by is the lamp: whatever crosses the glass takes its share of the light off the seats, the table and the wall. */
function train(g: Grid, t: number): void {
  trainSet(g);
  // the carriage rides over the rail joints, two knocks at a time, and sways a little between them
  const joint = wrap(t / 1.9) * 1.9;
  const jolt = 0.011 * (Math.exp(-joint * 11) + (joint > 0.24 ? Math.exp(-(joint - 0.24) * 11) : 0)) + 0.005 * Math.sin(t * 2.3) * noise(t * 0.7, 1);
  const pole = poleAt(t);
  const past = smooth(-0.4, -0.25, pole) * smooth(1.25, 0.8, pole);
  const leaves = 0.86 + 0.24 * noise(-t * SPEEDS.trees * 4, 2);
  const sun: Rgb = [1, 0.8, 0.42];
  area(g, -g.half, g.half, g.top, g.base, (x, y, i) => {
    if (inPane(x, y) || inLight(x, y)) {
      const big = y > PANE[1] - 0.01;
      if (!big) {
        put(g, i, [1, 0.95, 0.68], 0.95 + 0.1 * noise(x * 6 - t * 0.02, y * 20), BAR);
        return tone(g, i, [1, 0.8, 0.36], 1.7 + 0.6 * noise(x * 5 - t * 0.02, y * 9));
      }
      let [rgb, own, set] = outside(x, y + jolt, t, g.grain[i]!);
      // a pole close to the track, too quick to have hard edges
      const v = (y + jolt - PANE[1]) / (PANE[2] - PANE[1]);
      const off = Math.abs(x - pole);
      if (off < 0.15 && v > 0.2) {
        const arm = (Math.abs(v - 0.285) < 0.022 && off < 0.13) || (Math.abs(v - 0.46) < 0.018 && off < 0.07) || (v < 0.265 && Math.abs(wrap(off / 0.05 + 0.5) - 0.5) < 0.2 && off < 0.13);
        const solid = v > 0.225 ? smooth(0.036, 0.018, off) : 0;
        if (arm || solid > 0) {
          const a = Math.max(solid, arm ? 0.9 : 0);
          rgb = mix(rgb, [0.6, 0.38, 0.35], a);
          own += (0.42 - own) * a;
          if (a > 0.5) set = arm && solid < 0.5 ? BAR : POST;
        }
      }
      put(g, i, rgb, own * (0.85 + 0.22 * g.grain[i]!), set);
      return tone(g, i, rgb, own ** 2 * 1.5); // the sky is the brightest thing here
    }
    // the pole's shadow swings through the carriage the other way, and slower the further it falls from the glass
    const depth = Math.max(0, PANE[0] - x);
    const line = x - PANE[0] + (pole + 0.3) * 0.5 + (y - 0.5) * 0.25;
    const shadow = smooth(0, 0.05, depth) * smooth(0.1 + depth * 0.2, 0.02, Math.abs(line)) * 0.72; // only the wall and the seats stand where it can fall
    const lit = g.light[i * 3]! * leaves * (1 - shadow) * (1 - 0.2 * past);
    for (let k = 0; k < 3; k++) g.light[i * 3 + k] = sun[k]! * lit;
  });

  // wires: held up at the pole, sinking away on both sides of it
  for (const [dy, own] of [[0.285, 0.5], [0.31, 0.42], [0.46, 0.45]] as const)
    trace(g, g.half - PANE[0], (q) => {
      const x = PANE[0] + (g.half - PANE[0]) * q;
      return [x, PANE[1] - jolt + (PANE[2] - PANE[1]) * (dy + 0.11 * (1 - Math.exp(-Math.abs(x - pole) / 0.7)))];
    }, (x, y) => inPane(x, y) && dot(g, x, y, [0.7, 0.45, 0.42], own, BAR));

  // the table under the window, and light lying on it
  area(g, -0.02, 0.44, 0.885, 0.965, (x, y, i) => {
    const v = (y - 0.892) / 0.066;
    const w = 0.222 - 0.075 * v ** 1.4;
    if (v < 0 || v > 1 || Math.abs(x - 0.21) > w) return;
    const line = Math.abs(x - 0.21 + (pole - 0.3) * 0.8);
    const lit = leaves * (1 - 0.62 * past * smooth(0.12, 0.02, line));
    put(g, i, [1, 0.93, 0.76], (0.92 - 0.3 * v) * lit, v < 0.2 ? BAR : BALL);
    tone(g, i, [1, 0.84, 0.56], 0.5 * lit * (1 - 0.5 * v));
  });
  // dust turning in the light
  for (let i = 0; i < 70; i++) {
    const x = PANE[0] + 0.02 - 0.42 * rand(i + 0.3) + 0.02 * Math.sin(t * 0.4 + i);
    const y = 0.2 + 0.7 * wrap(rand(i + 0.8) + t * 0.008 * (i % 2 ? 1 : -1));
    dot(g, x, y, [1, 0.86, 0.5], 0.06, SPARK, 1.5 * Math.max(0, Math.sin(t * 0.7 + i * 1.9)));
  }
  cloud(g, 0.3, 0.2, 0.75, [1, 0.72, 0.3], 0.13);
}

// ---------------------------------------------------------------- lake

const BANK = 0.27; // the far edge of the water
/** Sprays of leaves in front of the lake: where each branch starts, which way it grows, and how long it is. The first ones hang in from the right, the rest stand up from below. */
const SPRAYS = [
  ...Array.from({ length: 46 }, (_, i) => {
    const q = (i + rand(i + 0.3)) / 46;
    return [0.98 - 0.42 * q ** 0.8 * rand(i + 0.6), 0.08 + 1.04 * q, Math.PI + 0.6 - 1.05 * rand(i + 0.9), 0.14 + 0.22 * rand(i + 0.1)] as const;
  }),
  ...Array.from({ length: 22 }, (_, i) => {
    const x = 0.09 + 0.46 * (rand(i + 0.45) - 0.5);
    return [x, 1.1, -Math.PI / 2 + 0.9 * (rand(i + 0.75) - 0.5) + 0.9 * (x - 0.06), (0.1 + 0.32 * Math.exp(-(((x - 0.02) / 0.13) ** 2))) * (0.6 + 0.4 * rand(i + 0.15))] as const;
  }),
];
const GLINTS = Array.from({ length: 3400 }, (_, i) => {
  const y = BANK + 0.008 + (1.1 - BANK) * rand(i + 0.17) ** 1.25;
  return [-0.95 + 1.6 * rand(i + 0.53) ** 1.7, y, rand(i + 0.91)] as const; // crowded toward the sun, on the left
});
/** How far the sun moves in from the left, and the leaves from the right, when the picture is too narrow to hold both. */
const drawIn = (g: Grid) => Math.max(0, 0.84 - g.half);
/** How brightly the sun is catching the water, 0–1: it swells and slackens as the wind does. */
export const glareAt = (t: number) => 0.72 + 0.2 * Math.sin(t * 0.62) + 0.08 * Math.sin(t * 1.7 + 1);

const lakeSet = fixed((g) => {
  area(g, -g.half, g.half, g.top, BANK + 0.03, (x, y, i) => {
    // a wooded shore in its own shade: heaped bushes, each with a little light on its crown
    const clump = noise(x * 9 + 3, y * 12) * 0.55 + noise(x * 22, y * 30) * 0.45;
    const lift = clump - (noise(x * 9 + 3, (y - 0.03) * 12) * 0.55 + noise(x * 22, (y - 0.03) * 30) * 0.45);
    const bush = smooth(0.17, 0.25, y) * smooth(0.45, 0.6, noise(x * 11, 4));
    const leaf = mix([0.16, 0.3, 0.16], [0.7, 0.72, 0.24], clamp(lift * 2 + bush * 0.6));
    put(g, i, leaf, (0.1 + 0.34 * clamp(lift * 3 + 0.2)) * (0.4 + 0.9 * g.grain[i]!), LEAF, (0.35 + 1.2 * clamp(lift * 3 + 0.25)) * (0.4 + 0.9 * g.grain[i]!));
    tone(g, i, [0.016, 0.045, 0.03], 1);
    reach(g, i, 0.75 * smooth(0.9, -0.9, x) ** 2 + 0.3 * bush, 0, 0);
  });
  area(g, -g.half, g.half, BANK, g.base, (x, y, i) => {
    const d = dist(x + 0.86 - drawIn(g), (y - BANK - 0.14) * 0.62) * (1 + 0.7 * drawIn(g));
    reach(g, i, 1.35 / (1 + (d / 0.44) ** 2) ** 1.5, 0, 0);
    const deep = clamp((y - BANK) / 0.8);
    const water = mix(mix([0.06, 0.62, 0.72], [0.02, 0.32, 0.56], smooth(0, 0.6, deep)), [0.05, 0.5, 0.46], 0.5 * smooth(0.55, 1, deep) * noise(x * 5, y * 6));
    for (let k = 0; k < 3; k++) g.skin[i * 3 + k] = water[k]!;
    tone(g, i, water, 0.2 + 0.08 * noise(x * 4, y * 9));
  });
});

/** Sun on a mountain lake, seen through leaves. The light is all in the glitter: each glint that flares lights the leaves hanging nearest to it. */
function lake(g: Grid, t: number): void {
  lakeSet(g);
  const glare = glareAt(t);
  const sun: Rgb = [1, 0.99, 0.94];
  kindle(g, mix([0, 0, 0], sun, glare));
  const wind = windAt(g, t);

  // the water: short ripples, closer together toward the far bank, whitening toward the sun. A gust roughens it as it crosses, and there it glitters more
  let [row, away] = [NaN, 0];
  area(g, -g.half, g.half, BANK, g.base, (x, y, i) => {
    if (y !== row) [row, away] = [y, Math.log(Math.max(0.01, y - BANK + 0.05))];
    const wide = x / (y - BANK + 0.2);
    const rough = wind[i % g.cols]!;
    const wave = noise(wide * 7 + t * 0.5, away * 24 - t * 1.5) * 0.55 + noise(wide * 17 - t * 0.9, away * 46 + t * 1.1) * 0.45;
    const lit = g.light[i * 3]!;
    const crest = smooth(0.4, 0.78, wave);
    const wink = 0.5 + 0.5 * Math.sin(t * (2.2 + 3.2 * g.grain[i]!) + g.grain[i]! * 611); // sunlight breaks up on the ripples, each cell in its own time
    const flash = smooth(0.62 - 0.3 * lit - 0.1 * rough, 0.8, wave * 0.6 + wink * 0.4);
    for (let k = 0; k < 3; k++) {
      const c = g.skin[i * 3 + k]!;
      g.own[i * 3 + k] = c * (0.3 + 0.62 * crest + 0.2 * g.grain[i]! - 0.16 * rough) * (0.5 + 0.5 * glare) + Math.min(1, lit * 1.25) * flash * (k ? 1.05 : 0.95);
      g.mist[i * 3 + k]! += c * 0.12 * crest + lit * lit * (0.1 + 0.34 * lit);
      g.skin[i * 3 + k] = 0;
    }
    g.set[i] = flash * lit > 0.3 ? BALL : crest > 0.5 ? WATER : BAR;
  });
  // the far bank's line of light
  for (let x = -g.half; x < g.half; x += g.ux) dot(g, x, BANK + 0.006, [0.86, 0.97, 1], (0.2 + 0.9 * noise(x * 30 - t, 2)) * (0.25 + 0.9 * smooth(0.6, -0.8, x)), BAR);

  // falls: thin ropes of water that part round the rock, and spray where they land
  for (const [fx, top, wide, lean] of [[-0.4, 0.05, 0.05, 0.12], [-0.33, 0.12, 0.05, -0.1], [0.2, 0.0, 0.03, 0.1], [0.25, 0.13, 0.06, -0.16]] as const) {
    for (let n = 0; n < 9; n++) {
      const u = (n + 0.5) / 4.5 - 1;
      const from = top + 0.07 * rand(n + fx * 9) + 0.03 * u * u;
      trace(g, (BANK - from) * 1.2, (q) => [fx + u * wide * (0.35 + 0.65 * q) + lean * wide * Math.sin(q * 5 + n), from + (BANK - from) * q], (x, y, q) => {
        const run = noise(n * 7.3 + fx * 40, q * 9 - t * 4.6);
        dot(g, x, y, [0.86, 0.95, 1], smooth(0.28, 0.75, run) * (0.35 + 0.65 * glare) * (0.1 + 0.9 * q ** 1.5) * (1 - 0.45 * Math.abs(u)), run > 0.6 ? POST : SPARK);
      });
    }
    cloud(g, fx, BANK - 0.01, wide * 1.7, [0.72, 0.88, 1], 0.16 * glare);
  }
  for (let i = 0; i < 9; i++) cloud(g, -0.86 + drawIn(g) + 0.07 * i + 0.02 * Math.sin(t * 0.3 + i * 2), 0.2 + 0.06 * Math.sin(i * 2.3), 0.13, [0.8, 0.9, 1], 0.2 * glare * (1 - i / 10));

  // glints: most are a speck, some flare into a star
  const flares: [number, number, number][] = [];
  for (const [at, gy, id] of GLINTS) {
    const gx = at + drawIn(g);
    if (Math.abs(gx) > g.half) continue;
    const gate = 0.45 - 0.35 * wind[Math.floor(g.cols / 2 + gx / g.ux)]!; // more of them catch the sun where the wind is
    const beat = (Math.sin(t * (1.9 + 2.3 * id) + id * 900 + gx * 5) - gate) / (1 - gate);
    if (beat <= 0) continue;
    const s = beat ** 2 * (0.55 + 0.45 * glare);
    const x = gx + 0.004 * Math.sin(t * 0.9 + id * 40);
    dot(g, x, gy, [0.94, 0.99, 1], 0.6 * smooth(0, 0.3, beat) + 1.4 * s, SPARK);
    if (id < 0.86 || s < 0.2) continue;
    const long = (0.008 + 0.024 * ((id - 0.86) / 0.14) ** 2) * s * (0.7 + gy * 0.6);
    for (const [ax, ay] of [[1, 0], [0, 1], [0.7, 0.7], [0.7, -0.7]] as const)
      trace(g, long * 2, (q) => [x + ax * long * (q * 2 - 1), gy + ay * long * (q * 2 - 1)], (px, py, q) => dot(g, px, py, [0.86, 0.97, 1], 1.5 * s * (1 - Math.abs(q * 2 - 1)) ** 0.8, stroke(ax, ay)));
    dot(g, x, gy, sun, 2.6 * s, SNOW);
    flares.push([x, gy, s]);
  }

  // leaves: a base of sun through them, and more from every glint close by. Each branch carries smaller ones, and the tips follow the wind late
  const STEP = 0.016;
  const branch = (n: number, x: number, y: number, a: number, long: number, close: typeof flares, twigs: boolean) => {
    const steps = Math.max(3, Math.ceil(long / STEP));
    for (let k = 0; k < steps; k++) {
      const air = wind[Math.min(g.cols - 1, Math.max(0, Math.floor(g.cols / 2 + (x - k * STEP * 0.6) / g.ux)))]!;
      const shiver = Math.sin(t * 7 + n * 1.7 - k * 0.5);
      a += (0.32 * air + 0.08 * air * shiver + 0.1 * Math.sin(t * 1.1 + n) + 0.7 * (rand(n + 0.2) - 0.5)) / steps + 0.012;
      const [px, py] = [x, y];
      x += Math.cos(a) * STEP;
      y += Math.sin(a) * STEP;
      trace(g, STEP * 1.5, (q) => [px + (x - px) * q, py + (y - py) * q], (bx, by) => {
        const c = cellAt(g, bx, by);
        if (c >= 0) put(g, c, [0.34, 0.26, 0.14], 0.2, stroke(Math.cos(a), Math.sin(a)));
      });
      if (x > g.half + 0.02 || y > g.base + 0.02) continue;
      const clump = noise(x * 9 + 3, y * 12 + 1); // the foliage hangs in clumps, sunny on top and dark beneath
      let sunlit = 0.3 + 0.6 * smooth(0.25, 0.7, clump) + 0.25 * smooth(0.95, 0.1, x) + 0.25 * (k / steps) + 0.35 * air;
      const autumn = x > 0.5 && y > 0.45 && noise(x * 9 + 11, y * 9 + 4) > 0.76;
      for (const [fx, fy, s] of close) {
        const d = (fx - x) ** 2 + (fy - y) ** 2;
        if (d < 0.02) sunlit += 0.45 * s * (1 - d / 0.02) ** 2;
      }
      for (const side of [-1, 1]) {
        const id = rand(n * 41 + k * 2.3 + side);
        if (twigs && k > 1 && id > 0.8) branch(n * 7 + k + side, x, y, a + side * (0.6 + 0.5 * id), long * (0.5 - (0.25 * k) / steps), close, false);
        const size = (0.0075 + 0.0055 * id) * (1 - (0.4 * k) / steps);
        const turn = a + side * (0.55 + 0.6 * id) + 0.6 * air * Math.sin(t * 8 + id * 30);
        const [ox, oy] = [Math.cos(turn), Math.sin(turn)];
        const face = id > 0.36 + 0.3 * air * Math.sin(t * 5 + id * 50) ? 1 : 0.36; // turned to the sun, or away from it; the wind flips it
        const lit = Math.min(1.15, (0.1 + 0.9 * Math.max(0, sunlit)) * face * (0.75 + 0.5 * id));
        const leaf = autumn ? mix([0.6, 0.26, 0.08], [1, 0.62, 0.24], lit) : mix([0.08, 0.3, 0.08], [0.86, 0.98, 0.3], lit);
        const [lx, ly] = [x + ox * size, y + oy * size];
        const [wide, high] = [size * (0.35 + 0.65 * Math.abs(ox)), size * (0.35 + 0.65 * Math.abs(oy))];
        area(g, lx - wide, lx + wide, ly - high, ly + high + g.uy, (cx, cy, c) => {
          const dx = (cx - lx) / size;
          const dy = (cy - ly) / size;
          const hit = (dx * ox + dy * oy) ** 2 + Math.abs(dy * ox - dx * oy) / 0.6 < 1;
          const up = dy - g.uy / size;
          if (!hit && (dx * ox + up * oy) ** 2 + Math.abs(up * ox - dx * oy) / 0.6 >= 1) return;
          put(g, c, leaf, hit ? lit : 0.05, hit ? LEAF : SPARK); // the shadow under it keeps it apart from the next
          tone(g, c, leaf, hit ? 0.12 * lit : 0.008);
        });
      }
    }
  };
  for (let n = 0; n < SPRAYS.length; n++) {
    const [at, sy, way, long] = SPRAYS[n]!;
    const sx = at > 0.45 ? at - drawIn(g) * 0.92 : at;
    const far = 0.15 + 1.5 * long; // glints past this can't light any of its leaves
    if (Math.abs(sx) < g.half + long) branch(n, sx, sy, way, long, flares.filter(([fx, fy]) => Math.abs(fx - sx) < far && Math.abs(fy - sy) < far), true);
  }
}

export const PLACES = {
  desk: { paint: desk, still: 4.95, rows: 124, cell: 0.6, pale: 0.04, fill: 0.2, glow: 0.35 },
  crossing: { paint: crossing, still: 1, rows: 132, cell: 0.6, pale: 0.03, fill: 0.22, glow: 0.24 },
  train: { paint: train, still: 4.3, rows: 124, cell: 0.6, pale: 0.03, fill: 0.2, glow: 0.12 },
  lake: { paint: lake, still: 3, rows: 128, cell: 0.6, pale: 0.02, fill: 0.22, glow: 0.22 },
  knight: { paint: knight, still: 2.5, rows: 130, cell: 0.6, pale: 0.04, fill: 0.24, glow: 0.3 },
  monitor: { paint: monitor, still: 9.6, rows: 128, cell: 0.6, pale: 0.03, fill: 0.26, glow: 0.22 },
} satisfies Record<string, AsciiScript>;
