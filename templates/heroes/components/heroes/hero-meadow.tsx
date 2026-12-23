"use client";

import * as React from "react";
import "@fontsource-variable/space-grotesk";
import { Brand } from "@/components/heroes/brand";
import { PixelType } from "@/components/heroes/pixel-type";
import { heroesConfig } from "@/lib/heroes-config";
import { cn, noise2, playScene, seeded, smoothstep } from "@/lib/heroes-utils";

type Rgb = readonly [number, number, number];
type Outfit = "sweater" | "shirt" | "robe";

interface MeadowScene {
  /** Sky from the top down to the horizon. */
  sky: readonly Rgb[];
  /** Where the light comes from, 0 to 1 across. The sky, the clouds and the grass all brighten toward it. */
  sun: { x: number; y: number; colour: Rgb };
  /** Cloud banks: centre and size, 0 to 1. */
  clouds: readonly { x: number; y: number; w: number; h: number }[];
  /** Height of the grass line at `u` (0 to 1 across), as a share of the height. */
  ridge: (u: number) => number;
  /** How much light the grass gets at a spot, 0 to 1. */
  light: (u: number, depth: number) => number;
  /** How long the grass is, 1 being knee high from across the field. */
  grass: number;
  figure?: { wears: Outfit; x: number; top: number; height: number };
}

const SCENES = {
  /** A clear day, a tall cloud bank and someone looking at it. */
  day: {
    sky: [[30, 84, 152], [42, 112, 186], [76, 152, 218], [150, 204, 240]],
    sun: { x: 1.04, y: 0.36, colour: [255, 255, 250] },
    clouds: [
      { x: 1.14, y: 0.4, w: 0.46, h: 0.56 },
      { x: 0.755, y: 0.3, w: 0.14, h: 0.12 },
      { x: 0.685, y: 0.21, w: 0.05, h: 0.09 },
      { x: 0.62, y: 0.37, w: 0.06, h: 0.055 },
      { x: 0.125, y: 0.57, w: 0.035, h: 0.07 },
    ],
    ridge: (u) => 0.6 - 0.02 * Math.sin(u * 7 + 0.9) + 0.03 * smoothstep(0.3, 0.62, u) - 0.03 * smoothstep(0.62, 0.95, u),
    light: (u, depth) => 0.5 - depth * 0.36 + smoothstep(0.5, 1, u) * smoothstep(0.42, 0, depth) * 0.5,
    grass: 1,
    figure: { wears: "sweater", x: 0.492, top: 0.47, height: 0.205 },
  },
  /** Rolling hills with the sun low on the right. */
  golden: {
    sky: [[30, 60, 110], [54, 100, 164], [128, 168, 210], [248, 230, 214]],
    sun: { x: 0.94, y: 0.5, colour: [255, 247, 232] },
    clouds: [
      { x: 0.96, y: 0.36, w: 0.2, h: 0.11 },
      { x: 0.8, y: 0.55, w: 0.2, h: 0.03 },
      { x: 0.16, y: 0.53, w: 0.13, h: 0.05 },
      { x: 0.05, y: 0.49, w: 0.07, h: 0.03 },
    ],
    ridge: (u) => 0.625 - 0.035 * Math.exp(-((u - 0.87) ** 2) / 0.02) - 0.05 * smoothstep(0.55, 0.05, u),
    // The right hill sits in its own shadow; a band of light runs along the foot of it.
    light: (u, depth) => 0.46 - depth * 0.4 - 0.36 * smoothstep(0.62, 0.1, 1 - u + depth * 1.5) * smoothstep(0.32, 0.18, depth) + 0.42 * Math.exp(-((depth + 0.06 - u * 0.42) ** 2) / 0.012),
    grass: 1.1,
  },
  /** A grey-blue afternoon, close behind someone in a long shirt. */
  shirt: {
    sky: [[58, 84, 130], [84, 120, 172], [126, 164, 208], [196, 220, 238]],
    sun: { x: 1, y: 0.5, colour: [255, 255, 255] },
    clouds: [
      { x: 1.02, y: 0.5, w: 0.2, h: 0.2 },
      { x: 0.78, y: 0.57, w: 0.11, h: 0.09 },
      { x: 0.65, y: 0.6, w: 0.06, h: 0.035 },
    ],
    ridge: (u) => 0.655 - 0.008 * Math.sin(u * 9),
    light: (u, depth) => 0.5 - depth * 0.2 + smoothstep(0.55, 1, u) * smoothstep(0.35, 0, depth) * 0.2,
    grass: 1.9,
    figure: { wears: "shirt", x: 0.52, top: 0.3, height: 0.47 },
  },
  /** A deep sky with cloud low on the right, and someone in a belted robe. */
  robe: {
    sky: [[28, 52, 108], [48, 88, 156], [96, 146, 204], [182, 214, 238]],
    sun: { x: 1, y: 0.42, colour: [255, 255, 255] },
    clouds: [
      { x: 0.98, y: 0.52, w: 0.3, h: 0.2 },
      { x: 0.73, y: 0.58, w: 0.12, h: 0.08 },
      { x: 0.13, y: 0.59, w: 0.05, h: 0.06 },
      { x: 0.31, y: 0.63, w: 0.05, h: 0.035 },
    ],
    ridge: (u) => 0.675 - 0.006 * Math.sin(u * 8 + 1),
    light: (u, depth) => 0.47 - depth * 0.24 + smoothstep(0.5, 1, u) * smoothstep(0.35, 0, depth) * 0.16,
    grass: 1.7,
    figure: { wears: "robe", x: 0.52, top: 0.4, height: 0.36 },
  },
} satisfies Record<string, MeadowScene>;

export type MeadowSceneName = keyof typeof SCENES;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
const GRASS: readonly Rgb[] = [[8, 26, 22], [16, 46, 30], [30, 74, 38], [52, 106, 46], [92, 144, 62], [150, 184, 88], [222, 230, 160]];
const GLYPHS = "01xX#@*+";
const SHADES = 13; // colour steps between neighbouring shades; the dither mixes them

const abgr = (r: number, g: number, b: number) => (255 << 24) | (Math.min(255, Math.max(0, b)) << 16) | (Math.min(255, Math.max(0, g)) << 8) | Math.min(255, Math.max(0, r));

/** The nearest shade, with an ordered dither between shades: the look of an old console sky. */
function shade(r: number, g: number, b: number, x: number, y: number) {
  const d = BAYER[(y % 4) * 4 + (x % 4)]!;
  return abgr(Math.round(r / SHADES + d) * SHADES, Math.round(g / SHADES + d) * SHADES, Math.round(b / SHADES + d) * SHADES);
}

function ramp(stops: readonly Rgb[], at: number): Rgb {
  const k = Math.min(0.9999, Math.max(0, at)) * (stops.length - 1);
  const i = Math.floor(k);
  const [a, b] = [stops[i]!, stops[i + 1]!];
  return [a[0] + (b[0] - a[0]) * (k - i), a[1] + (b[1] - a[1]) * (k - i), a[2] + (b[2] - a[2]) * (k - i)];
}

/** Someone seen from behind, lit from the right, `height` px tall and centred in a square that size. The meadow turns it into pixels. */
function paintFigure(wears: Outfit, height: number) {
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  g.canvas.width = g.canvas.height = height;
  g.setTransform(height / 100, 0, 0, height / 100, height / 2, 0);
  const lit = (from: string, middle: string, to: string, left: number, right: number) => {
    const c = g.createLinearGradient(left, 0, right, 0);
    c.addColorStop(0, from);
    c.addColorStop(0.55, middle);
    c.addColorStop(1, to);
    return c;
  };
  const fill = (path: string, style: string | CanvasGradient) => {
    g.fillStyle = style;
    g.fill(new Path2D(path));
  };
  const lines = (style: string, width: number, ...paths: string[]) => {
    g.lineWidth = width;
    g.strokeStyle = style;
    for (const p of paths) g.stroke(new Path2D(p));
  };
  const SHADE = "rgb(84 98 118 / 0.5)";
  const SHINE = "rgb(255 250 232 / 0.55)";
  if (wears === "sweater") {
    fill("M13 46L16 47L16.6 58L15 67H13L13.6 57Z", lit("#a57766", "#c99a80", "#e4b795", 12, 17));
    fill("M-12 56H12.5L11.5 101H3L1 72L-2.5 101H-10Z", lit("#837b77", "#ab9a88", "#f0cfa8", -12, 12));
    fill("M-3.6 19Q-12.5 21 -14 28L-15.4 51Q-13 53 -11 52L-11.6 59Q0 61.5 13.4 58.5L13 49Q15 50 16.6 47.5L13 27Q11 21 4 19Z", lit("#a9bccf", "#dcdfda", "#fffaea", -15, 16));
    lines(SHADE, 1.3, "M-10.6 31L-11 52", "M10.4 30L12.6 49", "M-4 40Q-2 50 -5 58", "M5 42Q4 51 7 58");
    fill("M-8.8 13Q-9.4 0 0.4 0Q9.6 0 9 13Q9 18 7.6 19.4Q0 21 -7.8 19Q-9 17 -8.8 13Z", lit("#4a2c33", "#6b4148", "#a87468", -9, 9));
  } else if (wears === "shirt") {
    fill("M-3.5 15H5.5L6.5 24H-4.5Z", lit("#5b4038", "#7c584a", "#b98a70", -4, 6));
    fill("M-3.6 21.6Q-12 23.4 -16 29Q-21 35 -22.6 46L-24.2 64Q-24.2 74 -21 80L-17.6 79L-19 101H19L18.4 79L22 80Q25 72 23.6 58L21.6 43Q20 33 15 28Q11 23.4 6 21.6Q1 23.6 -3.6 21.6Z", lit("#9fb0bf", "#a9aeae", "#f3ead6", -24, 23));
    lines(SHADE, 1.2, "M-14.6 38Q-17.6 58 -17.4 80", "M15 37Q18.6 57 18.2 80");
    lines(SHADE, 0.8, "M-10 31Q-11.6 60 -13 100", "M-5.4 30Q-5 62 -8 100", "M0.6 30Q0 66 -1 100", "M5.6 30Q7 64 5 100", "M10.6 32Q12.6 62 12 100");
    lines(SHINE, 0.8, "M-7.6 34Q-8 64 -10.4 100", "M8.4 32Q10 64 9 100", "M13.2 36Q16 62 15.4 100", "M3.2 40Q4 66 2.2 92");
    fill("M-8 8Q-9.6 13 -8.8 14.4L-8 15.2Q-8.4 19 -6.4 20Q-2.6 20.6 -1.4 17L-1 8Z", lit("#4b352f", "#6d4c40", "#8b6352", -9, -1));
    fill("M-9.6 9.6Q-9.4 0 0.6 0Q10.4 0.4 10 10.4Q9.8 15.4 6.6 18.4Q2 20.4 -1.2 17.4Q-1 12.4 -4.4 10.6Q-7.4 11 -9.6 9.6ZM5 15.6Q10.6 14.6 11 18.4Q10.2 21.6 6.4 20.6Z", lit("#1b1214", "#2c1b1b", "#7a4a34", -9, 10));
  } else {
    fill("M-14.6 60H-12L-11.8 72Q-12.4 78 -14.2 77Z", lit("#4b3a36", "#6d5046", "#8b6656", -15, -11));
    fill("M-8.8 48Q-10 74 -10.8 101H21.6Q19 70 12.4 48Z", lit("#9ea69f", "#c6c3b0", "#fff3dc", -10, 20));
    fill("M-3 15.4Q-10 18.6 -13.8 22.4Q-16 30 -16.8 44L-18 62L-10.4 62.4L-8.8 50.6H12.4L14 62.8L23 62.4Q20 42 16.2 24Q13 18.6 5.4 15.4Q1 17.4 -3 15.4Z", lit("#a4ab9f", "#c9c5b0", "#fff6e0", -18, 21));
    lines(SHADE, 1, "M-9.4 30Q-9.8 42 -9 51", "M11.6 30Q12 42 12.8 51", "M-5 45Q-7 48 -8 50", "M8 44Q10 48 12 50");
    lines(SHADE, 0.8, "M-5 53Q-7 76 -7.4 100", "M0 53Q-0.6 76 -1 100", "M4.6 53Q6 76 6 100", "M9 53Q13 76 14 100");
    lines(SHINE, 0.8, "M2.4 54Q3 76 2.6 100", "M7 54Q10 76 10.4 100", "M11 54Q16 76 17.8 100");
    lines("rgb(112 112 98 / 0.8)", 1.8, "M-8.8 50.4Q2 52 12.4 50.2");
    fill("M-7.2 11Q-7.6 0 0.6 0Q8.4 0.2 7.6 11L7 15.6Q0 17 -6.6 15.8Q-7.4 14 -7.2 11Z", lit("#17100f", "#2b1a18", "#6f4532", -7, 8));
  }
  return g.getImageData(0, 0, height, height).data;
}

/**
 * A meadow under a big sky, drawn pixel by pixel: a dithered sky, drifting cloud, thousands of blades
 * of grass leaning with the wind, and a grid of small characters flickering in the air. No images.
 * Fills its parent; put content on top of it.
 */
export function PixelMeadow({ scene: name = "day", pixel: smallest = 3, className }: { scene?: MeadowSceneName; /** Size of one pixel, in px. Wide screens use bigger ones, so the drawing costs the same. */ pixel?: number; className?: string }) {
  const root = React.useRef<HTMLDivElement>(null);
  const land = React.useRef<HTMLCanvasElement>(null);
  const air = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const el = root.current;
    const ctx = land.current?.getContext("2d");
    const ink = air.current?.getContext("2d");
    if (!el || !ctx || !ink) return;
    const scene: MeadowScene = SCENES[name];

    let pixel = smallest;
    let W = 0;
    let H = 0;
    let image = ctx.createImageData(1, 1);
    let out = new Uint32Array(0);
    let sky = new Uint32Array(0);
    let blades: { x: number; y: number; len: number; tone: number; sway: number; thick: boolean }[] = [];
    let cloudAt = new Float32Array(0);
    let ground = new Uint32Array(0);
    let skyDrawnFor = NaN;
    let ridge: number[] = [];
    let cells: { x: number; y: number; peak: number }[] = [];
    let cell = 11;
    let random = seeded(5);
    let person: { data: Uint8ClampedArray; size: number; left: number; top: number; feet: number } | null = null;

    const tones = Array.from({ length: 40 }, (_, i) => abgr(...ramp(GRASS, i / 39)));
    const toneOf = (k: number) => tones[Math.min(39, Math.max(0, Math.round(k * 39)))]!;
    const puffAt = (x: number, y: number) => noise2(x, y) * 0.4 + noise2(x * 2.3 + 4, y * 2.3) * 0.29 + noise2(x * 5, y * 5) * 0.19 + noise2(x * 11, y * 11) * 0.12;

    /** The sky with its clouds. They move so slowly that this only runs a couple of times a second. */
    const paintSky = (t: number) => {
      // On a phone the copy spans the sky, so the clouds sit lower and smaller, and keep the proportions they have on a wide screen.
      const clouds = W < H ? scene.clouds.map((c) => ({ x: c.x, y: Math.min(0.55, c.y + 0.16), w: c.w * 1.3, h: c.h * 0.34 })) : scene.clouds;
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          if (y > ridge[x]! + 2) continue;
          const u = x / W;
          let near = 0;
          for (const c of clouds) near = Math.max(near, 1 - Math.hypot((u - c.x) / c.w, (v - c.y) / c.h));
          const sun = Math.exp(-((u - scene.sun.x) ** 2 / 0.13 + (v - scene.sun.y) ** 2 / 0.2)) * 0.82;
          let [r, g, b] = ramp(scene.sky, v / 0.64);
          const dim = 1 - 0.2 * smoothstep(0.35, 1.05, Math.hypot(u - 0.62, (v - 0.5) * 1.1)); // darker toward the corner
          r *= dim;
          g *= dim;
          b *= dim;
          r += (scene.sun.colour[0] - r) * sun;
          g += (scene.sun.colour[1] - g) * sun;
          b += (scene.sun.colour[2] - b) * sun;
          let cloud = 0;
          if (near > 0) {
            const px = ((u * W) / H) * 6.2 - t * 0.02;
            const py = v * 11;
            const puff = puffAt(px, py);
            cloud = smoothstep(0.12, 0.5, near * 0.95 + (puff - 0.5) * 1.75 * (1 - 0.75 * near));
            // Bright where the cloud thins toward the light, blue-grey underneath.
            const face = Math.min(1, Math.max(0, 0.66 + (puff - puffAt(px + 0.2, py - 0.3)) * 2.2 + sun * 0.3 - (1 - near) * 0.1));
            r += (188 + 67 * face - r) * cloud;
            g += (208 + 47 * face - g) * cloud;
            b += (232 + 23 * face - b) * cloud;
          }
          cloudAt[i] = cloud;
          sky[i] = shade(r, g, b, x, y);
        }
      }
    };

    const resize = (w: number, h: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      pixel = Math.max(smallest, Math.round(w / 480));
      W = Math.ceil(w / pixel);
      H = Math.ceil(h / pixel);
      ctx.canvas.width = W;
      ctx.canvas.height = H;
      image = ctx.createImageData(W, H);
      out = new Uint32Array(image.data.buffer);
      sky = new Uint32Array(W * H);
      cloudAt = new Float32Array(W * H);
      skyDrawnFor = NaN;
      random = seeded(5);
      ridge = Array.from({ length: W }, (_, x) => (scene.ridge(x / W) + (noise2(x * 0.07, 3) - 0.5) * 0.012) * H);
      ground = new Uint32Array(W * H);
      for (let x = 0; x < W; x++) {
        const top = ridge[x]!;
        for (let y = Math.ceil(top); y < H; y++) ground[y * W + x] = toneOf(scene.light(x / W, (y - top) / (H - top)) * 0.55);
      }
      blades = [];
      const scale = scene.grass * Math.max(0.7, H / 200);
      for (let y = Math.floor(H * 0.5); y < H + 26 * scale; y++) {
        for (let x = random() * 2 - 12; x < W + 6; x += (1 + random() * (1.3 + Math.max(0, y / H - 0.6) * 9)) * scene.grass) {
          const top = ridge[Math.min(W - 1, Math.max(0, Math.floor(x)))]!;
          if (y < top) continue;
          const depth = (y - top) / Math.max(1, H - top);
          const clump = noise2(x * 0.045, y * 0.08) - 0.5;
          blades.push({
            x,
            y,
            len: (3.5 * scene.grass + Math.min(1.2, depth) * 20) * (0.55 + random() * 0.9) * scale,
            tone: scene.light(x / W, depth) + clump * 0.34 + (random() - 0.5) * 0.14 + (random() > 0.95 ? 0.22 : 0),
            sway: ((random() > 0.14 * scene.grass ** 2 ? 1 : -0.6) * (0.7 + random() * 0.6)) / scene.grass, // long grass stands every which way
            thick: depth > 0.5,
          });
        }
      }

      const f = scene.figure;
      person = null;
      if (f) {
        const size = Math.round(H * (W < H ? Math.min(0.26, f.height * 0.8) : f.height));
        const feet = (f.top + f.height) * H;
        person = { data: paintFigure(f.wears, size), size, left: Math.round(W * (W < H ? 0.5 : f.x) - size / 2), top: Math.round(feet - size), feet };
      }

      cell = w < 640 ? 9 : 11;
      ink.canvas.width = Math.round(w * dpr);
      ink.canvas.height = Math.round(h * dpr);
      ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink.font = `600 ${cell * 0.8}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ink.textAlign = "center";
      ink.textBaseline = "middle";
      cells = [];
      for (let y = 0; y * cell < h; y++) {
        for (let x = 0; x * cell < w; x++) {
          const u = (x * cell) / w;
          const line = ridge[Math.min(W - 1, Math.floor(u * W))]! * pixel;
          const v = (y * cell) / line; // 0 at the top, 1 at the grass
          const toSun = 1 - Math.min(1, Math.abs(u - scene.sun.x));
          const peak = v < 1.02 ? smoothstep(0, 0.8, toSun * 0.75 + v * 0.35) : smoothstep(1.3, 1, v) * smoothstep(0.55, 1, toSun) * 0.7;
          if (peak > 0.04) cells.push({ x, y, peak });
        }
      }
    };

    /** One character of the grid. Most stay faint; a few flare. */
    const type = (c: { x: number; y: number; peak: number }) => {
      ink.clearRect(c.x * cell, c.y * cell, cell, cell);
      const px = (c.x + 0.5) * cell;
      const py = (c.y + 0.5) * cell;
      const inCloud = cloudAt[Math.min(H - 1, Math.floor(py / pixel)) * W + Math.min(W - 1, Math.floor(px / pixel))] ?? 0;
      const flare = random();
      ink.globalAlpha = c.peak * (1 - inCloud * 0.6) * (flare > 0.9 ? 0.95 : 0.2 + flare * 0.34);
      ink.fillStyle = inCloud > 0.4 ? "#84b9e4" : "#c4ecff";
      ink.fillText(GLYPHS[Math.floor(random() * GLYPHS.length)]!, px, py);
    };

    const plot = (x: number, y: number, colour: number) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix >= 0 && ix < W && iy >= 0 && iy < H) out[iy * W + ix] = colour;
    };

    const drawFigure = (t: number) => {
      if (!person) return;
      const { data, size, left, top } = person;
      for (let y = 0; y < size; y++) {
        const at = y / size;
        // Hair ends and the hem catch the wind; the rest stays put.
        const loose = at < 0.24 ? smoothstep(0.1, 0.24, at) : smoothstep(0.6, 1, at) * 0.8;
        const blown = Math.round(Math.sin(t * 1.9 + at * 9) * loose * Math.max(0.7, size / 60));
        for (let x = 0; x < size; x++) {
          const i = (y * size + x) * 4;
          if (data[i + 3]! > 127) plot(left + x + blown, top + y, shade(data[i]!, data[i + 1]!, data[i + 2]!, x, y));
        }
      }
    };

    const draw = (t: number) => {
      const step = Math.floor(t * 2);
      if (step !== skyDrawnFor) {
        const first = Number.isNaN(skyDrawnFor);
        paintSky(step / 2);
        skyDrawnFor = step;
        if (first) cells.forEach(type);
      }
      out.set(sky);
      for (let i = 0; i < ground.length; i++) if (ground[i]) out[i] = ground[i]!;
      let standing = !person;
      for (const b of blades) {
        if (!standing && b.y > person!.feet) {
          drawFigure(t);
          standing = true;
        }
        const gust = noise2(b.x * 0.03 - t * 1.3, b.y * 0.045 + t * 0.15);
        const lean = (0.18 + gust * 0.95) * b.sway;
        for (let k = 0; k < b.len; k++) {
          const h = k / b.len;
          const x = b.x + b.len * lean * h * h;
          const y = b.y - k * (1 - Math.abs(lean) * 0.22 * h);
          const colour = toneOf(b.tone * (0.42 + 0.78 * h) + h * h * h * 0.12 + (gust - 0.5) * 0.14 * h);
          plot(x, y, colour);
          if (b.thick && h < 0.55) plot(x + 1, y, colour);
        }
      }
      ctx.putImageData(image, 0, 0);
      for (let i = cells.length * 0.012; i > 0; i--) type(cells[Math.floor(random() * cells.length)]!);
    };

    return playScene(el, 14, resize, draw).stop;
  }, [name, smallest]);

  return (
    <div ref={root} className={cn("hero-meadow-scene", className)} aria-hidden="true">
      <canvas ref={land} className="hero-meadow-land" />
      <canvas ref={air} />
    </div>
  );
}

/** A bright hero with the copy in an open pixel sky, over a meadow that moves with the wind. */
export function HeroMeadow({ scene, className }: { scene?: MeadowSceneName; className?: string }) {
  const { meadow, cta, nav } = heroesConfig;
  return (
    <section className={cn("hero-meadow", className)}>
      <PixelType />
      <PixelMeadow scene={scene ?? meadow.scene} pixel={meadow.pixel} />
      <header className="hero-meadow-bar">
        <Brand className="text-white" />
        <nav aria-label="Main" className="hidden gap-7 md:flex">
          {nav.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex justify-end">
          <a href={cta.signIn.href} className="hero-pill hero-meadow-ghost">
            {cta.signIn.label}
          </a>
        </div>
      </header>
      <div className="hero-meadow-copy">
        <h1 className="hero-pixel hero-rise">{meadow.title}</h1>
        <p className="hero-rise">{meadow.text}</p>
        <div className="hero-rise flex flex-wrap gap-2.5">
          <a href={cta.primary.href} className="hero-pill bg-white text-[#12406f]">
            {cta.primary.label}
          </a>
          <a href={cta.secondary.href} className="hero-pill hero-meadow-ghost">
            {cta.secondary.label}
          </a>
        </div>
      </div>
    </section>
  );
}
