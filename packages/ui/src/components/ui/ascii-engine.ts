// The character grid behind AsciiScene. A scene paints cells; some give off light of their own, some
// only show when light falls on them. The light is worked out first and the character is picked from
// the result, so a cell beside a lamp changes both its colour and its glyph. Not a component of its own.

export type Rgb = readonly [number, number, number];

export interface Grid {
  cols: number;
  rows: number;
  /** One cell's width and height. The unit is the height of a scene as it was composed, so circles come out round. */
  ux: number;
  uy: number;
  /** Half the scene's width in the same units: x runs from -half to half. */
  half: number;
  /** y at the top and bottom edges. 0 and 1, or a little beyond on a narrow frame, which sees more sky and more ground. */
  top: number;
  base: number;
  /** Light each cell gives off, rgb. */
  own: Float32Array;
  /** Colour each cell shows when lit, rgb. */
  skin: Float32Array;
  /** Light falling on each cell, rgb. */
  light: Float32Array;
  /** Soft colour behind the characters, rgb. */
  mist: Float32Array;
  /** Which of SETS each cell is drawn with. */
  set: Uint8Array;
  /** A fixed random value per cell, so neighbours of equal brightness still differ. */
  grain: Float32Array;
}

/** Characters from faint to dense. */
export const SETS = [" .:-=+*%8#@", "..,:+*xoO@", ".:vyxvYXVWM", "|", "-", "/", "\\", "_", ".-~-=~", ".:oxsoSXO8", "oO0Q@", ".'`:;+*"] as const;
export const AIR = 0;
export const SNOW = 1;
export const LEAF = 2;
export const POST = 3;
export const BAR = 4;
export const RISE = 5;
export const FALL = 6;
export const UNDER = 7;
export const WATER = 8;
export const PETAL = 9;
export const BALL = 10;
export const SPARK = 11;

/** A repeatable random value, 0–1. */
export function rand(n: number): number {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
}

export function createGrid(cols: number, rows: number, ux: number, uy = 1 / rows, top = 0): Grid {
  const n = cols * rows;
  return {
    cols,
    rows,
    ux,
    uy,
    half: (cols * ux) / 2,
    top,
    base: top + rows * uy,
    own: new Float32Array(n * 3),
    skin: new Float32Array(n * 3),
    light: new Float32Array(n * 3),
    mist: new Float32Array(n * 3),
    set: new Uint8Array(n),
    grain: Float32Array.from({ length: n }, (_, i) => rand(i)),
  };
}

export function clearGrid(g: Grid): void {
  g.own.fill(0);
  g.skin.fill(0);
  g.light.fill(0);
  g.mist.fill(0);
  g.set.fill(AIR);
}

/** The index of the cell at (x, y), or -1 outside the grid. */
export function cellAt(g: Grid, x: number, y: number): number {
  const c = Math.floor(g.cols / 2 + x / g.ux);
  const r = Math.floor((y - g.top) / g.uy);
  return c < 0 || r < 0 || c >= g.cols || r >= g.rows ? -1 : r * g.cols + c;
}

/** Marks the cell at (x, y): `own` is light it gives off, `skin` is how much of the light falling on it shows. The brighter mark wins, so crowds of dots keep their detail. */
export function dot(g: Grid, x: number, y: number, rgb: Rgb, own: number, set?: number, skin = 0): void {
  const i = cellAt(g, x, y);
  if (i < 0) return;
  for (let k = 0; k < 3; k++) {
    g.own[i * 3 + k] = Math.max(g.own[i * 3 + k]!, rgb[k]! * own);
    g.skin[i * 3 + k] = Math.max(g.skin[i * 3 + k]!, rgb[k]! * skin);
  }
  if (set !== undefined) g.set[i] = set;
}

/** Calls `paint` for every cell in a box, with the cell's centre and its index. */
export function area(g: Grid, x0: number, x1: number, y0: number, y1: number, paint: (x: number, y: number, i: number) => void): void {
  const c0 = Math.max(0, Math.floor(g.cols / 2 + x0 / g.ux));
  const c1 = Math.min(g.cols - 1, Math.ceil(g.cols / 2 + x1 / g.ux));
  const r0 = Math.max(0, Math.floor((y0 - g.top) / g.uy));
  const r1 = Math.min(g.rows - 1, Math.ceil((y1 - g.top) / g.uy));
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) paint((c + 0.5 - g.cols / 2) * g.ux, g.top + (r + 0.5) * g.uy, r * g.cols + c);
}

function pool(into: Float32Array, g: Grid, x: number, y: number, radius: number, rgb: Rgb, power: number): void {
  if (power <= 0) return;
  area(g, x - radius, x + radius, y - radius, y + radius, (cx, cy, i) => {
    const d = ((cx - x) ** 2 + (cy - y) ** 2) / (radius * radius);
    if (d >= 1) return;
    const a = power * (1 - d) ** 2;
    for (let k = 0; k < 3; k++) into[i * 3 + k]! += rgb[k]! * a;
  });
}

/** Lights everything within `radius` of (x, y), fading to nothing at the edge. */
export const shine = (g: Grid, x: number, y: number, radius: number, rgb: Rgb, power: number) => pool(g.light, g, x, y, radius, rgb, power);

/** A soft patch of colour behind the characters: smoke, sky glow, a flake out of focus. */
export const cloud = (g: Grid, x: number, y: number, radius: number, rgb: Rgb, power: number) => pool(g.mist, g, x, y, radius, rgb, power);

/** Turns light into a character code and an rgba colour for every cell. `pale` is how far the characters lean to white; the glow behind them keeps the full colour. */
export function resolve(g: Grid, codes: Uint16Array, pixels: Uint8ClampedArray, pale = 0): void {
  for (let i = 0; i < codes.length; i++) {
    const r = g.own[i * 3]! + g.skin[i * 3]! * g.light[i * 3]!;
    const gr = g.own[i * 3 + 1]! + g.skin[i * 3 + 1]! * g.light[i * 3 + 1]!;
    const b = g.own[i * 3 + 2]! + g.skin[i * 3 + 2]! * g.light[i * 3 + 2]!;
    const max = Math.max(r, gr, b);
    if (max < 0.03) {
      codes[i] = 32;
      pixels[i * 4 + 3] = 0;
      continue;
    }
    const ramp = SETS[g.set[i]!]!;
    codes[i] = ramp.charCodeAt(Math.floor(Math.min(0.999, max * (0.7 + 0.5 * g.grain[i]!)) * ramp.length));
    const white = Math.min(0.94, pale + Math.max(0, max - 1) * 0.6); // brighter than full: burn toward white
    pixels[i * 4] = ((r / max) * (1 - white) + white) * 255;
    pixels[i * 4 + 1] = ((gr / max) * (1 - white) + white) * 255;
    pixels[i * 4 + 2] = ((b / max) * (1 - white) + white) * 255;
    pixels[i * 4 + 3] = Math.min(1, max) ** 0.8 * 255;
  }
}

/** Averages each value with its neighbours, `rx` across and `ry` down. */
function blur(from: Float32Array, spare: Float32Array, w: number, h: number, rx: number, ry: number): void {
  const pass = (a: Float32Array, b: Float32Array, lines: number, jump: number, n: number, step: number, r: number) => {
    const share = 1 / (2 * r + 1);
    for (let line = 0; line < lines; line++)
      for (let k = 0; k < 3; k++) {
        const at = line * jump + k;
        let sum = a[at]! * r;
        for (let j = 0; j <= r; j++) sum += a[at + Math.min(n - 1, j) * step]!;
        for (let j = 0; j < n; j++) {
          b[at + j * step] = sum * share;
          sum += a[at + Math.min(n - 1, j + r + 1) * step]! - a[at + Math.max(0, j - r) * step]!;
        }
      }
  };
  pass(from, spare, h, w * 3, w, 3, rx);
  pass(spare, from, w, 3, h, w * 3, ry);
}

/** The glow, at half the grid's size: a thin body of colour behind the characters, and a wide bloom round whatever is bright. */
function createGlow(g: Grid) {
  const w = Math.ceil(g.cols / 2);
  const h = Math.ceil(g.rows / 2);
  const body = new Float32Array(w * h * 3);
  const bloom = new Float32Array(w * h * 3);
  const spare = new Float32Array(w * h * 3);
  const reach = (u: number, size: number) => Math.max(1, Math.round(size / (2 * u)));
  return {
    w,
    h,
    draw(pixels: Uint8ClampedArray, fill: number, glow: number) {
      body.fill(0);
      for (let i = 0; i < g.cols * g.rows; i++) {
        const j = ((i / g.cols) >> 1) * w + ((i % g.cols) >> 1);
        for (let k = 0; k < 3; k++) body[j * 3 + k]! += 0.25 * Math.min(3, g.own[i * 3 + k]! + g.skin[i * 3 + k]! * g.light[i * 3 + k]!);
      }
      for (let j = 0; j < w * h; j++) {
        const bright = Math.max(body[j * 3]!, body[j * 3 + 1]!, body[j * 3 + 2]!);
        for (let k = 0; k < 3; k++) bloom[j * 3 + k] = body[j * 3 + k]! * bright; // squared, so dim cells stay crisp
      }
      blur(body, spare, w, h, 1, 1);
      for (const size of [0.02, 0.028]) blur(bloom, spare, w, h, reach(g.ux, size), reach(g.uy, size));
      for (let j = 0; j < w * h; j++) {
        const i = Math.min(g.rows - 1, Math.floor(j / w) * 2) * g.cols + Math.min(g.cols - 1, (j % w) * 2);
        for (let k = 0; k < 3; k++) {
          const v = g.mist[i * 3 + k]! + body[j * 3 + k]! * fill + bloom[j * 3 + k]! * glow;
          pixels[j * 4 + k] = (1 - Math.exp(-v)) * 255 + g.grain[j]! - 0.5; // a little grain hides the steps in dark gradients
        }
        pixels[j * 4 + 3] = 255;
      }
    },
  };
}

export interface AsciiScript {
  /** Paints one moment. A scene that tracks a job also gets the point in its story. */
  paint: (g: Grid, t: number, point?: number) => void;
  /** The second shown when nothing may move. */
  still: number;
  /** Rows of type in the scene as composed, and a cell's width as a share of its height. */
  rows: number;
  cell: number;
  /** How far the characters lean to white over their own colour, 0–1. */
  pale: number;
  /** Strength of the colour behind the characters, and of the bloom round bright ones. */
  fill: number;
  glow: number;
}

export interface AsciiPlayer {
  stop: () => void;
  /** Sends a scene that tracks a job to this point in its story. It glides forward, and jumps straight there the first time, going back, or under reduced motion. */
  aim: (point: number | undefined) => void;
}

const FONT = 'Menlo, Consolas, "DejaVu Sans Mono", monospace'; // no ligatures: a whole row is drawn as one string
const HALF = 0.46; // every scene is composed at least this wide each side
const MOST = 46000; // cells: past this, wide frames get larger type rather than slower frames

/** Plays a scene into `canvas` until stopped. Pauses off screen and in a background tab; under reduced motion it draws a single frame. */
export function playAscii(canvas: HTMLCanvasElement, script: AsciiScript): AsciiPlayer {
  const ctx = canvas.getContext?.("2d") ?? null;
  const tint = document.createElement("canvas");
  const haze = document.createElement("canvas");
  const tctx = ctx && tint.getContext("2d");
  const hctx = ctx && haze.getContext("2d");
  if (!ctx || !tctx || !hctx) return { stop: () => undefined, aim: () => undefined }; // no canvas (tests, very old browsers): the plain background shows
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  let grid = createGrid(1, 1, 1);
  let glow = createGlow(grid);
  let codes = new Uint16Array(1);
  let image = tctx.createImageData(1, 1);
  let soft = hctx.createImageData(1, 1);
  let cw = 1;
  let ch = 1;
  let stretch = 1;
  let inset = 0;
  let clock = reduce ? script.still : 0;
  let point: number | undefined;
  let goal = 0;
  let last = 0;
  let cost = 0;
  let raf = 0;
  let visible = true;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const shape = canvas.width / canvas.height;
    const tall = Math.max(1, (HALF * 2) / shape); // a narrow frame shows the full width of the scene, and more above and below it
    const rows = Math.max(1, Math.round(Math.min(script.rows * tall, canvas.height / 4, Math.sqrt((MOST * script.cell) / shape))));
    ch = canvas.height / rows;
    const cols = Math.max(1, Math.ceil(canvas.width / (ch * script.cell)));
    cw = canvas.width / cols;
    ctx.font = `bold ${cw / 0.6}px ${FONT}`; // as large as a cell holds, so the letters mesh; resizing the canvas resets its context
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    const wide = ctx.measureText("M").width || cw;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${cw - wide}px`;
    else stretch = cw / wide; // no letter spacing in this browser: widen the characters a touch instead
    inset = "letterSpacing" in ctx ? (cw - wide) / 2 : 0;
    const uy = tall / rows;
    grid = createGrid(cols, rows, (uy * cw) / ch, uy, (1 - tall) * 0.55);
    glow = createGlow(grid);
    codes = new Uint16Array(cols * rows);
    tint.width = cols;
    tint.height = rows;
    haze.width = glow.w;
    haze.height = glow.h;
    image = tctx.createImageData(cols, rows);
    soft = hctx.createImageData(glow.w, glow.h);
  };

  const draw = () => {
    const { cols, rows } = grid;
    clearGrid(grid);
    script.paint(grid, clock, point);
    resolve(grid, codes, image.data, script.pale);
    glow.draw(soft.data, script.fill, script.glow);
    tctx.putImageData(image, 0, 0);
    hctx.putImageData(soft, 0, 0);

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(stretch, 0, 0, 1, 0, 0);
    for (let r = 0; r < rows; r++) ctx.fillText(String.fromCharCode.apply(null, codes.subarray(r * cols, (r + 1) * cols) as unknown as number[]), inset, (r + 0.5) * ch);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // white characters, then one stretched image colours them all
    ctx.globalCompositeOperation = "source-in";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tint, 0, 0, canvas.width, canvas.height);
    // the glow goes over everything as light
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(haze, 0, 0, glow.w * 2 * cw, glow.h * 2 * ch);
  };

  const frame = (now: number) => {
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    if (last && now - last < (cost > 30 ? cost * 2 : Math.max(12, Math.min(32, cost * 1.5)))) return; // 30 a second or better when it can; on a slow machine, drop frames before the page feels it
    const dt = last ? Math.min(0.25, (now - last) / 1000) : 0; // a slow machine drops frames, not time
    clock += dt;
    if (point !== undefined) point = Math.min(goal, point + dt * 3);
    last = now;
    const began = performance.now();
    draw();
    cost += (performance.now() - began - cost) * 0.15; // averaged, so the gaps between frames stay even; from zero, so a slow first frame doesn't hold the opening back
  };
  const start = () => {
    if (raf || reduce || !visible || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };

  resize();
  draw();
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => (resize(), draw())) : null;
  ro?.observe(canvas);
  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          start();
        })
      : null;
  io?.observe(canvas);
  document.addEventListener("visibilitychange", start);
  start();

  return {
    stop: () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", start);
    },
    aim: (to) => {
      goal = to ?? 0;
      if (!reduce && point !== undefined && to !== undefined && to > point) return; // the next frames glide there
      if (point === to) return;
      point = to;
      draw();
    },
  };
}
