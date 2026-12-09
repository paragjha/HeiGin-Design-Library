"use client";

import * as React from "react";
import { ChevronDown, Play, Square } from "lucide-react";
import { HeiGinMark } from "@heigin/ui";
import { ServiceLogo } from "@/components/heroes/service-logos";
import { heroesConfig, serviceLabels } from "@/lib/heroes-config";
import { cn } from "@/lib/heroes-utils";

/* ── Procedural Blue Bayer-Dithered Pixel Alpine Scenery ── */

// 8x8 ordered Bayer threshold matrix (0..63) for crisp halftone pixel gradients.
const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
] as const;

// 6-stop Swiss cobalt & alpine ice palette: pure paper white -> deep cobalt crevices.
const BLUE_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [255, 255, 255], // #ffffff sunlit snow & sky
  [219, 234, 254], // #dbeafe ice mist & soft snow shadow
  [147, 197, 253], // #93c5fd pale cerulean slope
  [59, 130, 246],  // #3b82f6 electric Swiss blue
  [29, 78, 216],   // #1d4ed8 deep cobalt rock face
  [23, 37, 84],    // #172554 darkest alpine crag shadow
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function hash2(ix: number, iy: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number, octaves: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += valueNoise2D(x * freq, y * freq) * amp;
    norm += amp;
    freq *= 2.04;
    amp *= 0.5;
  }
  return sum / norm;
}

function ridged2D(x: number, y: number, octaves: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  let weight = 1;
  for (let o = 0; o < octaves; o++) {
    const n = valueNoise2D(x * freq, y * freq);
    let signal = 1 - Math.abs(n * 2 - 1);
    signal = signal * signal * weight;
    weight = clamp01(signal * 1.8);
    sum += signal * amp;
    norm += amp;
    freq *= 2.12;
    amp *= 0.48;
  }
  return sum / norm;
}

/**
 * Continuous 3D alpine heightfield (world X, Z -> elevation).
 * Carves a sweeping sunlit glacier valley in the center foreground framed by tall sculpted
 * Swiss massifs on both flanks and a dramatic jagged horizon ridge behind the console.
 */
function alpineHeight(wx: number, wz: number): number {
  // Slight domain warp creates realistic glacial arêtes and sweeping mountain spurs
  const warpX = (fbm2D(wx * 0.42 + 2.3, wz * 0.42 + 1.1, 2) - 0.5) * 0.65;
  const warpZ = (fbm2D(wx * 0.42 + 8.7, wz * 0.42 + 5.4, 2) - 0.5) * 0.65;
  const x = wx + warpX;
  const z = wz + warpZ;

  // Primary sharp alpine ridge massifs + finer crag facets
  const macro = ridged2D(x * 0.52 + 3.4, z * 0.48 + 1.9, 4);
  const medium = ridged2D(x * 1.35 + 11.2, z * 1.25 + 6.7, 3);
  const detail = fbm2D(x * 3.1 + 4.1, z * 3.1 + 9.2, 2);

  // Broad amphitheater bowl: glacial valley low in center-front, soaring peaks left, right & far back
  const valleyPath = Math.sin(wz * 0.55) * 0.35;
  const flankDist = Math.abs(wx - valleyPath);
  const flankRise = smoothstep(0.25, 2.4, flankDist) * 0.68;
  const distantRange = smoothstep(2.2, 5.8, wz) * 0.52;

  // Hero framing summits placed naturally in world space to silhouette nicely on left & right
  const peakL1 = 0.56 * Math.exp(-((wx + 1.45) * (wx + 1.45) * 0.85 + (wz - 2.35) * (wz - 2.35) * 0.65));
  const peakL2 = 0.44 * Math.exp(-((wx + 2.6) * (wx + 2.6) * 0.55 + (wz - 3.6) * (wz - 3.6) * 0.45));
  const peakC = 0.36 * Math.exp(-((wx - 0.15) * (wx - 0.15) * 0.9 + (wz - 4.4) * (wz - 4.4) * 0.5));
  const peakR1 = 0.62 * Math.exp(-((wx - 1.38) * (wx - 1.38) * 0.95 + (wz - 2.25) * (wz - 2.25) * 0.75));
  const peakR2 = 0.52 * Math.exp(-((wx - 2.45) * (wx - 2.45) * 0.65 + (wz - 3.35) * (wz - 3.35) * 0.52));

  const ridgeMass = (macro * 0.72 + medium * 0.22 + detail * 0.06) * (0.68 + flankRise + distantRange);
  return ridgeMass + peakL1 + peakL2 + peakC + peakR1 + peakR2 - 0.18;
}

// Normalized directional alpine sun vector coming from high upper-left-front so both flanks catch rich cobalt shadow facets
const SUN_LEN = Math.hypot(-0.46, 0.74, -0.49);
const SUN_X = -0.46 / SUN_LEN;
const SUN_Y = 0.74 / SUN_LEN;
const SUN_Z = -0.49 / SUN_LEN;

/**
 * Procedural blue 8x8 Bayer-dithered pixel alpine scenery rendered on a crisp nearest-neighbor
 * canvas. Projects a true 3D perspective alpine heightfield with directional snow/rock shading
 * and aerial mist, then quantizes it through an 8x8 Bayer ordered dither matrix in Swiss blue.
 */
function DitheredAlpineScenery() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const pixelSize = 3; // Crisp 3px Swiss square dither cells

    let cols = 0;
    let rows = 0;
    let offscreen: HTMLCanvasElement | null = null;
    let offCtx: CanvasRenderingContext2D | null = null;
    let imgData: ImageData | null = null;
    let baseTone = new Float32Array(0);
    let mistMask = new Float32Array(0);
    let visible = true;
    let raf = 0;
    let lastDraw = 0;
    let startTime = 0;

    const buildTerrain = () => {
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(120, Math.round(rect.width));
      const cssH = Math.max(120, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      cols = Math.max(64, Math.ceil(cssW / pixelSize));
      rows = Math.max(48, Math.ceil(cssH / pixelSize));

      offscreen = document.createElement("canvas");
      offscreen.width = cols;
      offscreen.height = rows;
      offCtx = offscreen.getContext("2d");
      imgData = offCtx ? offCtx.createImageData(cols, rows) : null;

      baseTone = new Float32Array(cols * rows);
      mistMask = new Float32Array(cols * rows);

      // Perspective camera perched above the glacier valley looking toward the alpine panorama
      const camY = 1.06;
      const horizonY = rows * 0.45;
      const focal = rows * 0.92;
      const aspect = cols / Math.max(1, rows);
      const zNear = 0.55;
      const zFar = 7.4;
      const steps = 210;
      const zRatio = zFar / zNear;

      // Front-to-back horizon-buffered perspective projection (zero overdraw, true 3D normals)
      for (let c = 0; c < cols; c++) {
        const u = c / Math.max(1, cols - 1);
        const sx = (u - 0.5) * aspect * 0.92;
        let horizonRow = rows;

        for (let s = 0; s <= steps; s++) {
          const z = zNear * Math.pow(zRatio, s / steps);
          const wx = sx * z;
          const h = alpineHeight(wx, z);
          const projY = horizonY + ((camY - h) / z) * focal;
          const rowTop = Math.floor(projY);

          if (rowTop < horizonRow) {
            // Compute true 3D surface normal via central differences
            const eps = 0.018 * Math.sqrt(z);
            const dhx = alpineHeight(wx + eps, z) - alpineHeight(wx - eps, z);
            const dhz = alpineHeight(wx, z + eps) - alpineHeight(wx, z - eps);
            const nLen = Math.hypot(-dhx, 2 * eps, -dhz) || 1;
            const nx = -dhx / nLen;
            const ny = (2 * eps) / nLen;
            const nz = -dhz / nLen;

            // Directional upper-left alpine sunlight + steep rock exposure vs snow accumulation
            const diff = Math.max(0, nx * SUN_X + ny * SUN_Y + nz * SUN_Z);
            const steepness = clamp01(1 - ny); // 0 = flat snowfield, 1 = vertical crag cliff

            // Sunlit snow stays crisp white/pale ice; shadowed slopes and steep cliffs hold deep Swiss cobalt
            const shadowFactor = Math.pow(1 - diff, 1.25);
            const rockExposure = smoothstep(0.14, 0.48, steepness) * (0.48 + 0.52 * shadowFactor);
            const snowShade = shadowFactor * 0.46 + rockExposure * 0.66;

            // Slight extra snow accumulation in the flat lower glacial valley floor
            const highAltitudeRock = smoothstep(0.22, 0.95, h);
            let tone = clamp01(snowShade * (0.62 + 0.48 * highAltitudeRock));

            // Exponential distance aerial perspective separates near peaks from misty far ranges
            const fog = smoothstep(1.9, 7.1, z) * 0.72;
            tone = tone * (1 - fog) + 0.08 * fog;

            const startR = Math.max(0, rowTop);
            for (let r = startR; r < horizonRow; r++) {
              const idx = r * cols + c;
              baseTone[idx] = tone;
              mistMask[idx] = fog * 0.55;
            }
            horizonRow = startR;
            if (horizonRow === 0) break;
          }
        }

        // Fill sky above the farthest alpine ridge with pristine white + ultra-airy cloud wisps near peaks
        for (let r = 0; r < horizonRow; r++) {
          const v = r / Math.max(1, rows - 1);
          const idx = r * cols + c;
          const nearCrest = smoothstep(0.24, 0.50, v);
          const skyWisp = fbm2D(u * 4.2 + 0.9, v * 5.2 + 1.4, 3);
          baseTone[idx] = nearCrest * Math.max(0, skyWisp - 0.46) * 0.14;
          mistMask[idx] = nearCrest * 0.8;
        }
      }

      // Softly preserve pristine white readability behind the headline & subtitle zone
      for (let r = 0; r < rows; r++) {
        const v = r / Math.max(1, rows - 1);
        const topClear = smoothstep(0.16, 0.31, v);
        for (let c = 0; c < cols; c++) {
          const u = c / Math.max(1, cols - 1);
          const idx = r * cols + c;
          const centerDist = Math.hypot((u - 0.5) * 1.85, (v - 0.34) * 3.8);
          const subtitleClear = smoothstep(0.28, 0.76, centerDist);
          const mask = topClear * (0.20 + 0.80 * subtitleClear);
          baseTone[idx] = clamp01(baseTone[idx]! * mask);
          mistMask[idx] = mistMask[idx]! * mask;
        }
      }
    };

    const render = (timeSec: number) => {
      if (!offscreen || !offCtx || !imgData || cols === 0 || rows === 0) return;
      const data = imgData.data;
      const maxStop = BLUE_PALETTE.length - 1;
      const driftX = reduce ? 0 : timeSec * 0.14;

      for (let r = 0; r < rows; r++) {
        const bayerRow = BAYER_8[r & 7]!;
        const v = r / Math.max(1, rows - 1);
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          let tone = baseTone[idx]!;
          const mWeight = mistMask[idx]!;

          // Gentle drifting alpine mist shimmer when motion is enabled
          if (!reduce && mWeight > 0.01) {
            const u = c / Math.max(1, cols - 1);
            const wisp = valueNoise2D(u * 3.6 - driftX, v * 4.8 + 2.1);
            tone = clamp01(tone + (wisp - 0.48) * 0.075 * mWeight);
          }

          // Multi-tone 8x8 Bayer ordered dithering across our 6-stop Swiss blue palette
          const scaled = tone * maxStop;
          const lo = Math.floor(scaled);
          const hi = lo < maxStop ? lo + 1 : maxStop;
          const frac = scaled - lo;
          const threshold = (bayerRow[c & 7]! + 0.5) / 64;
          const rgb = frac > threshold ? BLUE_PALETTE[hi]! : BLUE_PALETTE[lo]!;

          const p = idx * 4;
          data[p] = rgb[0];
          data[p + 1] = rgb[1];
          data[p + 2] = rgb[2];
          data[p + 3] = 255;
        }
      }

      offCtx.putImageData(imgData, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(offscreen, 0, 0, canvas.width, canvas.height);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!startTime) startTime = now;
      // Throttle atmospheric mist updates to ~10 fps for crisp dither cadence & near-zero CPU
      if (now - lastDraw >= 95) {
        lastDraw = now;
        render((now - startTime) / 1000);
      }
      if (!reduce && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    const start = () => {
      if (reduce) {
        render(0);
        return;
      }
      if (!raf && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    buildTerrain();
    render(0);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            buildTerrain();
            render(startTime ? (performance.now() - startTime) / 1000 : 0);
          })
        : null;
    ro?.observe(canvas);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = !!entry?.isIntersecting;
            if (visible) start();
          })
        : null;
    io?.observe(canvas);

    const onVis = () => {
      if (!document.hidden) start();
    };
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-voice-scenery=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block size-full [image-rendering:pixelated]"
    />
  );
}

/**
 * Architectural sharp-cornered (`0px` radius) Swiss-grid voice agent hero: every control, badge,
 * console panel, play trigger and trust grid cell preserves crisp `0px` square geometry, backed
 * by procedural blue 8×8 Bayer-dithered pixel alpine mountains and HeiGin Inter typography.
 */
export function HeroVoice({ className }: { className?: string }) {
  const { voice, brand, cta } = heroesConfig;
  const [presetIdx, setPresetIdx] = React.useState(0);
  const [voiceIdx, setVoiceIdx] = React.useState(0);
  const [speaking, setSpeaking] = React.useState(false);

  const currentPreset = voice.presets[presetIdx] ?? voice.presets[0]!;
  const currentVoice = voice.voices[voiceIdx] ?? voice.voices[0]!;

  return (
    <div className={cn("min-h-screen bg-[#f4f5f7] font-sans text-[#111317]", className)}>
      {/* Strict Swiss vertical framing grid — 0px corner radius everywhere */}
      <div className="mx-auto min-h-screen w-[min(1160px,calc(100%-32px))] border-x border-[#e2e5ea] bg-white">
        {/* Sharp full-width architectural top bar */}
        <header className="flex h-16 items-center justify-between border-b border-[#e2e5ea] px-6 md:px-10">
          <a
            href={brand.href}
            className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[#111317]"
          >
            <HeiGinMark size={18} />
            <span className="lowercase">{brand.name}</span>
          </a>

          <nav aria-label="Main" className="hidden items-center gap-7 text-[13.5px] text-[#525866] md:flex">
            {voice.nav.map((link) => (
              <a key={link.href} href={link.href} className="transition-colors hover:text-[#111317]">
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href={cta.signIn.href}
            className="inline-flex h-9 items-center rounded-none border border-[#d6dae0] bg-[#f4f5f7] px-5 text-[13px] font-medium text-[#111317] transition-colors hover:bg-[#e8eaee]"
          >
            {voice.loginLabel}
          </a>
        </header>

        {/* Hero stage backed by procedural blue Bayer-dithered pixel alpine mountains */}
        <main className="relative overflow-hidden border-b border-[#e2e5ea] bg-white">
          <DitheredAlpineScenery />

          <div className="relative z-10 mx-auto max-w-[780px] px-6 pb-20 pt-14 text-center md:px-10 md:pb-24 md:pt-16">
            {/* Sharp 0px eyebrow box */}
            <p className="mb-6 inline-flex items-center rounded-none border border-[#dde1e8] bg-white/95 px-3.5 py-1.5 text-[12px] font-medium text-[#525866]">
              {voice.eyebrow}
            </p>

            <h1 className="m-0 whitespace-pre-line text-[clamp(38px,5.2vw,60px)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111317] hero-rise">
              {voice.title}
            </h1>

            <p className="mx-auto mt-5 max-w-[520px] text-[15px] leading-[1.6] text-[#3f4552] hero-rise [animation-delay:80ms]">
              {voice.subtitle}
            </p>

            {/* Sharp 0px dark obsidian interactive voice agent console */}
            <section
              aria-label="Interactive voice agent console"
              className="mx-auto mt-10 max-w-[660px] rounded-none border border-white/15 bg-[#111317] text-left text-[#f4f4f5] shadow-[0_28px_64px_-24px_rgb(10_24_48/0.55)]"
            >
              <div className="flex min-h-[126px] items-start justify-between gap-4 p-5 md:p-6">
                <p className="m-0 max-w-[520px] text-[15px] leading-[1.55] text-[#e6e8ec]" role="status" aria-live="polite">
                  {currentPreset.transcript}
                </p>

                {/* Minimal sharp square equalizer indicator while speaking */}
                <div className="flex h-5 shrink-0 items-end gap-1 pt-1" aria-hidden="true">
                  {[0, 120, 240, 80].map((delay, i) => (
                    <span
                      key={i}
                      className={cn(
                        "block w-[3px] rounded-none bg-[#60a5fa]",
                        speaking ? "h-5 hero-voice-bar" : "h-1.5 opacity-40",
                      )}
                      style={speaking ? { animationDelay: `${delay}ms` } : undefined}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0c0e11] px-4 py-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {voice.presets.map((preset, idx) => (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={presetIdx === idx}
                      onClick={() => {
                        setPresetIdx(idx);
                        setSpeaking(true);
                      }}
                      className={cn(
                        "h-8 rounded-none border px-3 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3b82f6]",
                        presetIdx === idx
                          ? "border-white/30 bg-white/15 text-white"
                          : "border-white/10 bg-white/5 text-[#a1a7b3] hover:bg-white/10 hover:text-white",
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVoiceIdx((v) => (v + 1) % voice.voices.length)}
                    aria-label={`Active voice ${currentVoice.name} (${currentVoice.region}). Switch voice.`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-none border border-white/12 bg-white/6 px-3 text-[12px] font-medium text-[#e6e8ec] transition hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3b82f6]"
                  >
                    <span className="font-mono text-[10.5px] text-[#94a3b8]">{currentVoice.region}</span>
                    <span>{currentVoice.name}</span>
                    <ChevronDown size={12} className="text-[#94a3b8]" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-pressed={speaking}
                    aria-label={speaking ? "Stop voice preview" : "Play voice preview"}
                    onClick={() => setSpeaking((s) => !s)}
                    className="grid size-8 place-items-center rounded-none bg-white text-[#111317] transition hover:bg-[#e6e8ec] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3b82f6]"
                  >
                    {speaking ? (
                      <Square size={11} fill="currentColor" aria-hidden="true" />
                    ) : (
                      <Play size={12} fill="currentColor" className="translate-x-[1px]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>

        {/* 5-column sharp 1px Swiss-grid trust band */}
        <section
          aria-label={voice.trustLabel}
          className="grid border-b border-[#e2e5ea] sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="flex items-center border-b border-[#e2e5ea] px-6 py-6 text-[12.5px] leading-[1.45] text-[#666d7c] sm:border-r lg:border-b-0">
            {voice.trustLabel}
          </div>
          {voice.trustPartners.map((partner, idx) => {
            const isWordmark = partner === "stripe" || partner === "hubspot" || partner === "salesforce" || partner === "aws";
            return (
              <div
                key={partner}
                className={cn(
                  "flex items-center justify-center gap-2 border-b border-[#e2e5ea] px-6 py-6 opacity-65 grayscale transition hover:opacity-100 hover:grayscale-0 lg:border-b-0",
                  idx < voice.trustPartners.length - 1 && "sm:border-r",
                )}
              >
                <ServiceLogo
                  name={partner}
                  size={partner === "salesforce" ? 28 : isWordmark ? 22 : 19}
                  title={isWordmark ? serviceLabels[partner] : undefined}
                />
                {!isWordmark && <span className="text-[13.5px] font-medium text-[#3f4552]">{serviceLabels[partner]}</span>}
              </div>
            );
          })}
        </section>

        {/* Off-white architectural integration statement block */}
        <section className="bg-[#f8f9fa] px-6 py-14 md:px-16 md:py-16">
          <p className="mx-auto max-w-[780px] text-[clamp(20px,2.4vw,26px)] font-normal leading-[1.45] tracking-[-0.02em] text-[#525866]">
            {voice.statementLead}{" "}
            <strong className="font-medium text-[#111317]">{voice.statementBold}</strong>
          </p>
        </section>
      </div>
    </div>
  );
}
