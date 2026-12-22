"use client";

import * as React from "react";
import "@fontsource-variable/space-grotesk";
import { Brand } from "@/components/heroes/brand";
import { PixelType } from "@/components/heroes/pixel-type";
import { heroesConfig } from "@/lib/heroes-config";
import { cn, noise2, playScene, seeded, smoothstep } from "@/lib/heroes-utils";

const COLS = 132; // the scene is computed this coarse, then blurred smooth by CSS
const GLYPHS = "/+*2=t"; // dim to bright
const ORANGE = [214, 112, 62];
const LIME = [172, 206, 88];
const BLUE = [112, 176, 204];

const gauss = (d: number, spread: number) => Math.exp(-(d * d) / spread);

/** Soft light along a line from (ax, ay) to (bx, by), `ra` wide at the start and `rb` at the end. */
function beam(x: number, y: number, ax: number, ay: number, bx: number, by: number, ra: number, rb: number) {
  const k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  const r = ra + (rb - ra) * k;
  return Math.exp(-((x - ax - (bx - ax) * k) ** 2 + (y - ay - (by - ay) * k) ** 2) / (r * r));
}

/**
 * The scene: haze over deep blue, a figure in front of it as a dark shape, light breaking over the face
 * and characters typed where it is brightest. The shape comes from `src`, a cut-out portrait
 * (transparent background); without one the light glows on its own.
 */
function CodePortrait({ src }: { src?: string }) {
  const root = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLCanvasElement>(null);
  const type = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const el = root.current;
    const soft = field.current?.getContext("2d");
    const ink = type.current?.getContext("2d");
    const pick = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!el || !soft || !ink || !pick) return;

    let W = 0;
    let H = 0;
    let rows = 0;
    let cell = 18;
    let image = soft.createImageData(1, 1);
    let lum = new Float32Array(0);
    let portrait: HTMLImageElement | null = null;
    const random = seeded(11);
    const specks = Array.from({ length: 2600 }, () => ({ x: random(), y: random(), rate: 0.6 + random() * 2.4, phase: random() * 7 }));

    const resize = (w: number, h: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = w;
      H = h;
      cell = w < 640 ? 13 : Math.max(15, Math.min(26, w / 81));
      rows = Math.max(8, Math.round((COLS * h) / w));
      for (const c of [soft.canvas, pick.canvas]) {
        c.width = COLS;
        c.height = rows;
      }
      ink.canvas.width = Math.round(w * dpr);
      ink.canvas.height = Math.round(h * dpr);
      ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink.font = `500 ${cell}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ink.textAlign = "center";
      ink.textBaseline = "middle";
      image = soft.createImageData(COLS, rows);
      lum = new Float32Array(COLS * rows);
    };

    const draw = (t: number) => {
      const tall = rows > COLS; // phones: the figure is smaller and higher, clear of the copy
      const size = tall ? 0.6 : 1; // how much of the height the figure's space takes
      const cx = (tall ? 0.56 : 0.5) + Math.sin(t * 0.35) * 0.014;
      const wide = COLS / rows / size;
      const nod = 0.012 * Math.sin(t * 0.5);
      let figure: Uint8ClampedArray | null = null;
      if (portrait) {
        const h = size * rows * 1.02;
        const w = (h * portrait.naturalWidth) / portrait.naturalHeight;
        pick.setTransform(1, 0, 0, 1, 0, 0);
        pick.clearRect(0, 0, COLS, rows);
        // Leans back: the head stays, the shoulders move away from the light.
        pick.setTransform(1, 0, 0.3, 1, cx * COLS - 0.09 * h, (0.06 + nod) * size * rows);
        pick.drawImage(portrait, -0.435 * w, 0, w, h);
        figure = pick.getImageData(0, 0, COLS, rows).data;
      }
      // The light opens to the right like two fingers; they part and close as the head moves.
      const part = 0.012 * Math.sin(t * 0.6);
      const reach = 0.012 * Math.sin(t * 0.43 + 1);
      for (let y = 0; y < rows; y++) {
        const v = y / rows;
        const Y = v / size - nod; // figure space: 0 to 1 down, X from its middle in the same unit
        for (let x = 0; x < COLS; x++) {
          const u = x / COLS;
          const X = (u - cx) * wide;
          const i = y * COLS + x;
          const sky = gauss(u - 0.36, 0.09) * gauss(v - 0.12, 0.62);
          const back = gauss(u - 0.66, 0.012) * gauss(v - 0.62, 0.05) + 0.8 * gauss(u - 0.77, 0.006) * gauss(v - 1, 0.03);
          const mist = gauss(X + 0.42, 0.13) * gauss(Y - 1.04, 0.2);
          const chest = gauss(X + 0.2, 0.017) * gauss(Y - 0.84, 0.03) * (0.94 + 0.06 * Math.sin(t * 0.8));
          let r = 3 + sky * 13 + back * 26 + mist * 104 + chest * 112 + gauss(u, 0.02) * gauss(v - 0.9, 0.05) * 14;
          let g = 4 + sky * 48 + back * 36 + mist * 114 + chest * 122;
          let b = 26 + sky * 66 + back * 42 + mist * 92 + chest * 78;
          if (figure) {
            const a = (figure[i * 4 + 3]! / 255) * 0.98;
            r += (2 - r) * a;
            g += (2 - g) * a;
            b += (18 - b) * a;
          }
          const neck = gauss(X, 0.004) * gauss(Y - 0.6, 0.005);
          r += neck * 40;
          g += neck * 22;
          b += neck * 22;
          const top = beam(X, Y, -0.06, 0.37, 0.09 + reach, 0.25 - part, 0.058, 0.03);
          const low = beam(X, Y, -0.07, 0.395, 0.1 - reach, 0.415 + part, 0.07, 0.034);
          const tail = beam(X, Y, -0.07, 0.395, -0.23 - reach, 0.4, 0.068, 0.04) * smoothstep(-0.32, -0.08, X);
          const glow = 1 - (1 - top * 0.92) * (1 - low) * (1 - tail) * (1 - 0.7 * gauss(X + 0.05, 0.004) * gauss(Y - 0.47, 0.003));
          // Warm where the light arrives and along its upper rim, cool where it leaves.
          const warmth = X + (Y - 0.36) * 0.5 - (1 - glow) * 0.17;
          const from = warmth < -0.05 ? ORANGE : BLUE;
          const k = Math.min(1, Math.abs(warmth + 0.05) / (warmth < -0.05 ? 0.13 : 0.2));
          const lit = Math.min(1, glow * 1.06);
          r += (LIME[0]! + (from[0]! - LIME[0]!) * k - r * 0.55) * lit;
          g += (LIME[1]! + (from[1]! - LIME[1]!) * k - g * 0.55) * lit;
          b += (LIME[2]! + (from[2]! - LIME[2]!) * k - b * 0.55) * lit;
          image.data.set([r, g, b, 255], i * 4);
          lum[i] = (r * 0.3 + g * 0.6 + b * 0.1) / 255;
        }
      }
      soft.putImageData(image, 0, 0);

      const at = (px: number, py: number) => lum[Math.min(rows - 1, Math.floor((py / H) * rows)) * COLS + Math.min(COLS - 1, Math.floor((px / W) * COLS))] ?? 0;
      ink.clearRect(0, 0, W, H);
      ink.fillStyle = "#fffdf0";
      for (let y = 0; y * cell < H; y++) {
        for (let x = 0; x * cell < W; x++) {
          const px = (x + 0.5) * cell;
          const py = (y + 0.5) * cell;
          const X = (px / W - cx) * wide;
          // Typed on the shadow side of the light, in drifting patches, and never behind the copy.
          const patch = noise2((X + 0.9) * 7.2 + t * 0.12, (py / H / size) * 13.5 - t * 0.09);
          const m = smoothstep(0.19, 0.6, at(px + cell * 1.5, py)) * smoothstep(-0.34, -0.06, X + (py / H - 0.4) * 0.16) * smoothstep(0.2, 0.52, patch);
          if (m < 0.05) continue;
          const step = m * 0.62 + (noise2(x * 0.7 + t * 0.4, y * 0.9) - 0.3) * 0.7;
          ink.globalAlpha = Math.min(0.92, 0.1 + 0.95 * m);
          ink.fillText(GLYPHS[Math.min(GLYPHS.length - 1, Math.max(0, Math.floor(step * GLYPHS.length)))]!, px, py);
        }
      }
      for (const s of specks) {
        ink.globalAlpha = Math.min(0.8, 0.06 + at(s.x * W, s.y * H) * 1.3) * (0.5 + 0.5 * Math.sin(t * s.rate + s.phase));
        ink.fillRect(s.x * W, s.y * H, 1, 1);
      }
      ink.globalAlpha = 1;
    };

    const scene = playScene(el, 24, resize, draw);
    if (src) {
      const img = new Image();
      img.crossOrigin = "anonymous"; // the scene reads its pixels, so another host must allow it
      img.onload = () => {
        portrait = img;
        scene.redraw();
      };
      img.src = src;
    }
    return scene.stop;
  }, [src]);

  return (
    <div ref={root} className="hero-code-scene" aria-hidden="true">
      <canvas ref={field} className="hero-code-field" />
      <canvas ref={type} />
      <div className="hero-code-lines" />
    </div>
  );
}

/** A dark hero with a softly lit figure drawn in light and typed characters, the copy on one side and three numbers on the other. */
export function HeroCode({ className }: { className?: string }) {
  const { code, cta } = heroesConfig;
  return (
    <section className={cn("hero-code hero-dark", className)}>
      <PixelType />
      <CodePortrait src={code.portrait} />
      <header className="hero-code-bar">
        <Brand className="text-white" />
        <nav aria-label="Main" className="hidden gap-1.5 md:flex">
          {code.nav.map((item, i) => (
            <a key={item.label} href={item.href} aria-current={i === 0 ? "page" : undefined} className="hero-code-link">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex justify-end gap-2">
          <a href={cta.secondary.href} className="hero-code-link hero-code-demo">
            {cta.secondary.label}
          </a>
          <a href={cta.primary.href} className="hero-code-link hero-code-solid">
            {cta.primary.label}
          </a>
        </div>
      </header>
      <div className="hero-code-body">
        <div className="hero-code-copy">
          <a href={code.news.href} className="hero-code-news hero-rise">
            <span>{code.news.badge}</span>
            {code.news.label}
          </a>
          <h1 className="hero-pixel hero-rise">
            {code.title.map((part) => (
              <span key={part.text} className={part.dim ? "text-[#8794ab]" : undefined}>
                {part.text}{" "}
              </span>
            ))}
          </h1>
          <p className="hero-rise">{code.text}</p>
          <a href={cta.primary.href} className="hero-code-link hero-code-solid hero-code-cta hero-rise">
            {code.action}
          </a>
        </div>
        <dl className="hero-code-stats">
          {code.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd className="hero-pixel">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
