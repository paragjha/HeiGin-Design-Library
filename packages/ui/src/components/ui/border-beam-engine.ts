// Mood-adaptive border beam canvas engine: rounded-rectangle SDF, uniform perimeter mapping,
// ordered 4x4 Bayer dithering, completion burst sparks, smooth glow variant, and pointer-based
// real-time mood scoring. Zero external dependencies.

export type BorderBeamMood = "neutral" | "calm" | "focused" | "excited" | "frustrated";
export type BorderBeamVariant = "dither" | "smooth";
export type BorderBeamState = "active" | "idle" | "completed";
export type BorderBeamTheme = "auto" | "light" | "dark";

export type RGB = readonly [number, number, number];

export interface BorderBeamMoodReading {
  /** Detected emotional state derived from live interaction dynamics. */
  mood: BorderBeamMood;
  /** Normalised intensity score from 0 to 1. */
  intensity: number;
}

export interface MoodProfile {
  palette: readonly [RGB, RGB, RGB, RGB];
  /** Base orbits per second around the full perimeter. */
  speed: number;
  /** Multiplier on dither spread distance from the border edge. */
  spread: number;
  /** Amount of temporal pixel shimmer / volatility (0–1). */
  jitter: number;
  /** Incandescent white-hot core highlight factor (0–1). */
  coreHeat: number;
  /** Default intensity when the caller omits `intensity`. */
  defaultIntensity: number;
}

export const MOOD_PROFILES: Record<BorderBeamMood, MoodProfile> = {
  neutral: {
    // Emerald -> cyan -> violet -> orchid (cool iridescent spectrum)
    palette: [
      [52, 211, 153],
      [34, 211, 238],
      [167, 139, 250],
      [232, 121, 249],
    ],
    speed: 0.16,
    spread: 1.0,
    jitter: 0.18,
    coreHeat: 0.68,
    defaultIntensity: 0.48,
  },
  calm: {
    // Mint teal -> sky blue -> periwinkle -> ice blue
    palette: [
      [45, 212, 191],
      [56, 189, 248],
      [129, 140, 248],
      [147, 197, 253],
    ],
    speed: 0.1,
    spread: 0.85,
    jitter: 0.08,
    coreHeat: 0.45,
    defaultIntensity: 0.34,
  },
  focused: {
    // Cobalt -> crisp cyan -> electric indigo -> glacier blue
    palette: [
      [59, 130, 246],
      [6, 182, 212],
      [99, 102, 241],
      [125, 211, 252],
    ],
    speed: 0.21,
    spread: 0.94,
    jitter: 0.14,
    coreHeat: 0.62,
    defaultIntensity: 0.58,
  },
  excited: {
    // Warm amber -> coral rose -> vivid magenta -> neon cyan
    palette: [
      [251, 191, 36],
      [251, 113, 133],
      [232, 121, 249],
      [34, 211, 238],
    ],
    speed: 0.28,
    spread: 1.18,
    jitter: 0.34,
    coreHeat: 0.74,
    defaultIntensity: 0.76,
  },
  frustrated: {
    // Crimson -> hot rose -> scorching orange -> voltage magenta
    palette: [
      [239, 68, 68],
      [244, 63, 94],
      [249, 115, 22],
      [236, 72, 153],
    ],
    speed: 0.42,
    spread: 1.42,
    jitter: 0.64,
    coreHeat: 0.82,
    defaultIntensity: 0.92,
  },
};

/** Canvas overhang in CSS pixels on each side so outer dither sparks, glow and completion bursts aren't clipped. */
export const BLEED = 28;

const WHITE: RGB = [255, 255, 255];

/** Normalised 4x4 ordered Bayer matrix (values in (0, 1)). */
const BAYER4: readonly number[] = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
].map((v) => (v + 0.5) / 16);

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function mixRgb(a: RGB, b: RGB, k: number): [number, number, number] {
  const t = clamp01(k);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Deterministic spatial/temporal 0–1 hash for pixel twinkle and scatter. */
export function cellHash(x: number, y: number, step = 0): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(step, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Samples a cyclic palette of RGB stops at normalised position `t` (wraps cleanly across [0, 1)). */
export function samplePalette(palette: readonly RGB[], t: number): RGB {
  const n = palette.length;
  if (n === 0) return [34, 211, 238];
  if (n === 1) return palette[0]!;
  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * n;
  const i = Math.floor(scaled) % n;
  const j = (i + 1) % n;
  return mixRgb(palette[i]!, palette[j]!, scaled - Math.floor(scaled));
}

/* ----------------------------------------------------- rounded-rect geometry */

export interface RoundedRectMetrics {
  w: number;
  h: number;
  r: number;
  hx: number;
  hy: number;
  bx: number;
  by: number;
  topLen: number;
  sideLen: number;
  arcLen: number;
  perimeter: number;
}

export function roundedRectMetrics(w: number, h: number, radius: number): RoundedRectMetrics {
  const safeW = Math.max(2, w);
  const safeH = Math.max(2, h);
  const r = Math.max(0, Math.min(radius, safeW / 2, safeH / 2));
  const hx = safeW / 2;
  const hy = safeH / 2;
  const bx = Math.max(0, hx - r);
  const by = Math.max(0, hy - r);
  const topLen = bx * 2;
  const sideLen = by * 2;
  const arcLen = (Math.PI / 2) * r;
  const perimeter = Math.max(1, 2 * topLen + 2 * sideLen + 4 * arcLen);
  return { w: safeW, h: safeH, r, hx, hy, bx, by, topLen, sideLen, arcLen, perimeter };
}

/**
 * Exact signed distance `sd` (0 on the rounded-rect border, <0 inside, >0 outside) and
 * uniform clockwise perimeter coordinate `u` in [0, 1) starting at the top-left tangent point.
 */
export function signedDistanceAndPerimeter(x: number, y: number, m: RoundedRectMetrics): { sd: number; u: number } {
  const px = x - m.hx;
  const py = y - m.hy;
  const ax = Math.abs(px);
  const ay = Math.abs(py);
  const qx = ax - m.bx;
  const qy = ay - m.by;

  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inside = Math.min(Math.max(qx, qy), 0);
  const sd = outside + inside - m.r;

  let s: number;
  if (px > m.bx && py < -m.by) {
    // Top-right corner
    const angle = Math.atan2(py + m.by, px - m.bx); // [-pi/2, 0]
    s = m.topLen + m.r * (angle + Math.PI / 2);
  } else if (px > m.bx && py > m.by) {
    // Bottom-right corner
    const angle = Math.atan2(py - m.by, px - m.bx); // [0, pi/2]
    s = m.topLen + m.arcLen + m.sideLen + m.r * angle;
  } else if (px < -m.bx && py > m.by) {
    // Bottom-left corner
    const angle = Math.atan2(py - m.by, px + m.bx); // [pi/2, pi]
    s = m.topLen * 2 + m.arcLen * 2 + m.sideLen + m.r * (angle - Math.PI / 2);
  } else if (px < -m.bx && py < -m.by) {
    // Top-left corner
    const angle = Math.atan2(py + m.by, px + m.bx); // [-pi, -pi/2]
    s = m.topLen * 2 + m.arcLen * 3 + m.sideLen * 2 + m.r * (angle + Math.PI);
  } else {
    // Project onto the nearest straight edge (handles both outside straight bands and interior)
    const distTopBottom = m.hy - ay;
    const distLeftRight = m.hx - ax;
    if (distTopBottom <= distLeftRight) {
      if (py <= 0) {
        s = Math.min(m.topLen, Math.max(0, px + m.bx));
      } else {
        s = m.topLen + m.arcLen * 2 + m.sideLen + Math.min(m.topLen, Math.max(0, m.bx - px));
      }
    } else if (px >= 0) {
      s = m.topLen + m.arcLen + Math.min(m.sideLen, Math.max(0, py + m.by));
    } else {
      s = m.topLen * 2 + m.arcLen * 3 + m.sideLen + Math.min(m.sideLen, Math.max(0, m.by - py));
    }
  }

  return { sd, u: ((s / m.perimeter) % 1 + 1) % 1 };
}

/** Position and outward unit normal on the rounded-rectangle perimeter for `u` in [0, 1). */
export function pointOnPerimeter(u: number, m: RoundedRectMetrics): { x: number; y: number; nx: number; ny: number } {
  let s = (((u % 1) + 1) % 1) * m.perimeter;
  const { hx, hy, bx, by, r, topLen, sideLen, arcLen } = m;

  if (s <= topLen) {
    return { x: hx - bx + s, y: 0, nx: 0, ny: -1 };
  }
  s -= topLen;
  if (s <= arcLen && r > 0) {
    const a = -Math.PI / 2 + s / r;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    return { x: hx + bx + nx * r, y: hy - by + ny * r, nx, ny };
  }
  s -= arcLen;
  if (s <= sideLen) {
    return { x: m.w, y: hy - by + s, nx: 1, ny: 0 };
  }
  s -= sideLen;
  if (s <= arcLen && r > 0) {
    const a = s / r;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    return { x: hx + bx + nx * r, y: hy + by + ny * r, nx, ny };
  }
  s -= arcLen;
  if (s <= topLen) {
    return { x: hx + bx - s, y: m.h, nx: 0, ny: 1 };
  }
  s -= topLen;
  if (s <= arcLen && r > 0) {
    const a = Math.PI / 2 + s / r;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    return { x: hx - bx + nx * r, y: hy + by + ny * r, nx, ny };
  }
  s -= arcLen;
  if (s <= sideLen) {
    return { x: 0, y: hy + by - s, nx: -1, ny: 0 };
  }
  s -= sideLen;
  const a = -Math.PI + (r > 0 ? s / r : 0);
  const nx = Math.cos(a);
  const ny = Math.sin(a);
  return { x: hx - bx + nx * r, y: hy - by + ny * r, nx, ny };
}

/* ----------------------------------------------------- mood adaptive scorer */

export function moodFromScore(score: number): BorderBeamMood {
  const s = clamp01(score);
  if (s >= 0.72) return "frustrated";
  if (s >= 0.5) return "excited";
  if (s >= 0.25) return "focused";
  return "neutral";
}

export interface MoodTracker {
  recordMove: (x: number, y: number, now: number) => BorderBeamMoodReading;
  recordClick: (now: number) => BorderBeamMoodReading;
  tick: (dt: number) => BorderBeamMoodReading;
  read: () => BorderBeamMoodReading;
  reset: () => void;
}

/**
 * Computes a live emotional agitation score (0–1) from pointer kinematics and rapid clicks:
 * calm movement rests around ~0.05 (neutral), sustained purposeful motion climbs to focused/excited,
 * and abrupt direction reversals (cursor shaking) or rage-clicks spike into frustrated (0.72–0.98).
 */
export function createMoodTracker(baseline = 0.05): MoodTracker {
  const floor = clamp01(baseline);
  let score = floor;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let prevVx = 0;
  let prevVy = 0;
  let hasPrev = false;
  const recentClicks: number[] = [];

  const reading = (): BorderBeamMoodReading => ({
    mood: moodFromScore(score),
    intensity: Math.round(clamp01(score) * 100) / 100,
  });

  return {
    recordMove(x: number, y: number, now: number) {
      if (!hasPrev || now - lastT > 350) {
        lastX = x;
        lastY = y;
        lastT = now;
        prevVx = 0;
        prevVy = 0;
        hasPrev = true;
        return reading();
      }
      const dt = Math.max(4, now - lastT);
      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);
      const vx = dx / dt; // px / ms
      const vy = dy / dt;
      const speed = dist / dt;
      const prevSpeed = Math.hypot(prevVx, prevVy);

      if (speed > 0.25) {
        // Gentle velocity contribution keeps purposeful motion in neutral/focused
        score += Math.min(0.06, (speed - 0.25) * 0.018);

        // Direction reversal while moving quickly signals cursor thrashing / frustration
        if (prevSpeed > 0.25) {
          const dot = (vx * prevVx + vy * prevVy) / (speed * prevSpeed);
          if (dot < -0.2) {
            const reversal = (-dot - 0.2) / 0.8; // 0..1
            score += (0.14 + 0.16 * reversal) * Math.min(1.6, speed / 0.8);
          }
        }
      }

      score = Math.min(0.98, Math.max(floor, score));
      lastX = x;
      lastY = y;
      lastT = now;
      prevVx = vx;
      prevVy = vy;
      return reading();
    },

    recordClick(now: number) {
      // Prune clicks older than 1.2s
      while (recentClicks.length && now - recentClicks[0]! > 1200) recentClicks.shift();
      recentClicks.push(now);
      if (recentClicks.length >= 2) {
        score = Math.min(0.98, score + 0.18 + Math.min(0.24, (recentClicks.length - 2) * 0.12));
      } else {
        score = Math.min(0.98, score + 0.05);
      }
      return reading();
    },

    tick(dt: number) {
      if (dt > 0) {
        // Decay smoothly toward the calm baseline when interaction settles
        const decay = Math.exp(-dt * 0.58);
        score = floor + (score - floor) * decay;
      }
      return reading();
    },

    read: reading,

    reset() {
      score = floor;
      hasPrev = false;
      recentClicks.length = 0;
    },
  };
}

/* -------------------------------------------------------- colour resolution */

let pxCtx: CanvasRenderingContext2D | null | undefined;
const colourCache = new Map<string, RGB>();

/** Resolves any CSS colour (hex, rgb, hsl, oklch, `var(--hg-…)`) into sRGB via a 1x1 canvas. */
export function resolveCssColor(color: string, contextEl?: HTMLElement | null): RGB {
  let resolved = color.trim();
  if (resolved.startsWith("var(") && contextEl && typeof getComputedStyle === "function") {
    const match = resolved.match(/^var\(\s*(--[^,\s)]+)/);
    if (match?.[1]) {
      const val = getComputedStyle(contextEl).getPropertyValue(match[1]).trim();
      if (val) resolved = val;
    }
  }
  const hit = colourCache.get(resolved);
  if (hit) return hit;
  if (pxCtx === undefined && typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    pxCtx = c.getContext?.("2d", { willReadFrequently: true }) ?? null;
  }
  if (!pxCtx) return [34, 211, 238];
  pxCtx.clearRect(0, 0, 1, 1);
  pxCtx.fillStyle = resolved;
  pxCtx.fillRect(0, 0, 1, 1);
  const d = pxCtx.getImageData(0, 0, 1, 1).data;
  const rgb: RGB = [d[0] ?? 34, d[1] ?? 211, d[2] ?? 238];
  colourCache.set(resolved, rgb);
  return rgb;
}

function detectDarkSurface(host: HTMLElement, mode: BorderBeamTheme): boolean {
  if (mode === "dark") return true;
  if (mode === "light") return false;
  if (typeof getComputedStyle !== "function") return true;

  // Prefer the first wrapped element's background (e.g. a dark prompt card on a light docs page),
  // then fall back up the ancestor chain.
  const firstChild = Array.from(host.children).find((el) => el.tagName !== "CANVAS") as HTMLElement | undefined;
  let el: HTMLElement | null = firstChild ?? host;
  while (el) {
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
      const m = bg.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/);
      if (m) {
        const alpha = m[4] === undefined ? 1 : Number(m[4]);
        if (alpha > 0.15) {
          const lum = Number(m[1]) * 0.299 + Number(m[2]) * 0.587 + Number(m[3]) * 0.114;
          return lum < 130;
        }
      }
    }
    el = el.parentElement;
  }
  const rootTheme = document.documentElement.dataset.theme;
  if (rootTheme === "dark") return true;
  if (rootTheme === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function detectRadius(host: HTMLElement, explicit?: number): number {
  if (typeof explicit === "number" && Number.isFinite(explicit)) return Math.max(0, explicit);
  if (typeof getComputedStyle !== "function") return 12;

  const tryRead = (el: HTMLElement | null | undefined): number => {
    if (!el) return 0;
    const raw = parseFloat(getComputedStyle(el).borderTopLeftRadius);
    return Number.isFinite(raw) ? raw : 0;
  };

  const own = tryRead(host);
  if (own > 0) return own;
  const firstChild = Array.from(host.children).find((el) => el.tagName !== "CANVAS") as HTMLElement | undefined;
  const childRadius = tryRead(firstChild);
  if (childRadius > 0) return childRadius;
  const parentRadius = tryRead(host.parentElement);
  if (parentRadius > 0) return parentRadius;
  return 12;
}

/* ---------------------------------------------------------- engine runtime */

export interface BorderBeamRuntimeConfig {
  variant: BorderBeamVariant;
  mood: BorderBeamMood;
  intensity?: number;
  state: BorderBeamState;
  colors?: readonly string[];
  speed: number;
  beamCount: 1 | 2 | 3;
  pixelSize: number;
  borderWidth: number;
  radius?: number;
  theme: BorderBeamTheme;
  paused: boolean;
}

interface BurstSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  rgb: RGB;
}

/**
 * Evaluates combined beam intensity (0–1) at perimeter position `u` for `beamCount` traveling arcs.
 * Returns `{ energy, hueOffset }` where `energy` is peak intensity and `hueOffset` distinguishes arcs.
 */
export function beamEnvelopeAt(
  u: number,
  phase: number,
  beamCount: number,
  arcLength: number,
): { energy: number; hueOffset: number } {
  let maxEnergy = 0;
  let bestHue = 0;

  for (let i = 0; i < beamCount; i++) {
    const head = (phase + i / beamCount) % 1;
    // Distance behind the head going counter-clockwise from head
    const behind = (head - u + 1) % 1;
    let e = 0;
    if (behind < arcLength) {
      const k = 1 - behind / arcLength; // 1 at head -> 0 at tail
      e = k * k * (0.45 + 0.55 * k);
    } else if (behind > 1 - 0.045) {
      // Soft rounded leading tip ahead of head
      const ahead = (1 - behind) / 0.045;
      e = (1 - ahead) * (1 - ahead) * 0.85;
    }
    if (e > maxEnergy) {
      maxEnergy = e;
      bestHue = i / Math.max(1, beamCount);
    }
  }
  return { energy: maxEnergy, hueOffset: bestHue };
}

export interface BorderBeamEngineHandle {
  wake: () => void;
  destroy: () => void;
}

/**
 * Starts the 2D canvas border beam renderer on `beamCanvas` and its blurred twin `glowCanvas`.
 * Reads live props and mood state from `readConfig` / `readLiveMood` each frame so prop updates
 * smoothly ease colours, speed and spread without tearing down the loop.
 */
export function startBorderBeam(
  host: HTMLElement,
  beamCanvas: HTMLCanvasElement,
  glowCanvas: HTMLCanvasElement | null,
  readConfig: () => BorderBeamRuntimeConfig,
  readLiveMood?: () => BorderBeamMoodReading | null,
): BorderBeamEngineHandle {
  const ctx = beamCanvas.getContext?.("2d") ?? null;
  if (!ctx) return { wake: () => undefined, destroy: () => undefined };
  const gctx = glowCanvas?.getContext?.("2d") ?? null;

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  let width = 0;
  let height = 0;
  let radius = 12;
  let dark = true;

  // Eased live animation parameters for liquid mood transitions
  const initCfg = readConfig();
  const initProfile = MOOD_PROFILES[initCfg.mood];
  const curPalette: [[number, number, number], [number, number, number], [number, number, number], [number, number, number]] = [
    [...initProfile.palette[0]],
    [...initProfile.palette[1]],
    [...initProfile.palette[2]],
    [...initProfile.palette[3]],
  ];
  let curIntensity = initCfg.intensity ?? initProfile.defaultIntensity;
  let curSpread = initProfile.spread;
  let curJitter = initProfile.jitter;
  let curCoreHeat = initProfile.coreHeat;
  let curSpeed = initProfile.speed;
  let curOpacity = initCfg.state === "completed" ? 0 : initCfg.state === "idle" ? 0.36 : 1;

  let prevState: BorderBeamState = initCfg.state;
  const sparks: BurstSpark[] = [];

  let phase = 0.12;
  let clock = 0;
  let last = 0;
  let raf = 0;
  let visible = true;
  let destroyed = false;

  const resolveTargetPalette = (cfg: BorderBeamRuntimeConfig, mood: BorderBeamMood): readonly [RGB, RGB, RGB, RGB] => {
    if (cfg.colors && cfg.colors.length > 0) {
      const resolved = cfg.colors.map((c) => resolveCssColor(c, host));
      return [
        resolved[0]!,
        resolved[1 % resolved.length]!,
        resolved[2 % resolved.length]!,
        resolved[3 % resolved.length]!,
      ];
    }
    return MOOD_PROFILES[mood].palette;
  };

  const measure = () => {
    const cfg = readConfig();
    const rect = host.getBoundingClientRect();
    width = Math.max(0, rect.width);
    height = Math.max(0, rect.height);
    radius = detectRadius(host, cfg.radius);
    dark = detectDarkSurface(host, cfg.theme);
    if (glowCanvas) glowCanvas.dataset.tone = dark ? "dark" : "light";

    const cw = Math.max(1, Math.round((width + BLEED * 2) * dpr));
    const ch = Math.max(1, Math.round((height + BLEED * 2) * dpr));
    for (const c of [beamCanvas, glowCanvas]) {
      if (!c) continue;
      if (c.width !== cw || c.height !== ch) {
        c.width = cw;
        c.height = ch;
      }
    }
  };

  const spawnCompletionBurst = (m: RoundedRectMetrics, cfg: BorderBeamRuntimeConfig) => {
    if (reduce) return;
    const count = Math.min(110, Math.max(48, Math.round(m.perimeter / 8)));
    const arcLen = cfg.beamCount === 1 ? 0.44 : cfg.beamCount === 2 ? 0.36 : 0.28;
    const cell = Math.max(2, cfg.pixelSize);
    for (let i = 0; i < count; i++) {
      const u = (i / count + cellHash(i, 7, 1) * (1 / count)) % 1;
      const { energy, hueOffset } = beamEnvelopeAt(u, phase, cfg.beamCount, arcLen);
      // Concentrate sparks around where the beams currently sit, with a few stray embers elsewhere
      if (energy < 0.08 && cellHash(i, 19, 3) > 0.28) continue;
      const pt = pointOnPerimeter(u, m);
      const jitterN = (cellHash(i, 3, 5) - 0.35) * 14;
      const speedOut = 18 + cellHash(i, 11, 9) * 44;
      const tangent = (cellHash(i, 17, 13) - 0.5) * 28;
      const rgb = samplePalette(curPalette, u * 1.6 + hueOffset * 0.45 + clock * 0.06);
      sparks.push({
        x: pt.x + pt.nx * jitterN,
        y: pt.y + pt.ny * jitterN,
        vx: pt.nx * speedOut - pt.ny * tangent,
        vy: pt.ny * speedOut + pt.nx * tangent,
        life: 0,
        maxLife: 0.75 + cellHash(i, 23, 17) * 0.7,
        size: cell * (0.8 + cellHash(i, 29, 19) * 0.45),
        rgb,
      });
    }
  };

  const drawDither = (
    m: RoundedRectMetrics,
    cfg: BorderBeamRuntimeConfig,
    opacity: number,
  ) => {
    const cell = Math.max(1.5, Math.min(6, cfg.pixelSize));
    const pitch = Math.max(cell + 0.75, cell * 1.45);
    const thicknessScale = Math.max(0.55, cfg.borderWidth / 2);
    // Keep neutral-0.05 crisp and vibrant; higher intensity boosts arc length, scatter and heat
    const energyFloor = 0.58 + 0.42 * curIntensity;
    const arcLen = (cfg.beamCount === 1 ? 0.48 : cfg.beamCount === 2 ? 0.4 : 0.31) * (0.9 + 0.24 * curIntensity);

    // Hug the rounded-rect silhouette tightly on the outside while tapering richly INWARD
    // into the container edge — matching the crisp dithered rim seen on dark cards and capsules.
    const maxInner = Math.min(18, (8 + 7 * curSpread * energyFloor) * thicknessScale);
    const maxOuter = Math.min(10, (1.8 + 4.8 * curSpread * curIntensity) * thicknessScale);
    const flickerStep = reduce ? 0 : Math.floor(clock * (7 + 15 * curJitter));

    // Scan grid cells across the perimeter band, skipping the interior box far from all borders.
    const xStart = -Math.ceil(maxOuter / pitch) * pitch;
    const xEnd = m.w + maxOuter;
    const yStart = -Math.ceil(maxOuter / pitch) * pitch;
    const yEnd = m.h + maxOuter;
    const innerMinX = maxInner + 2;
    const innerMaxX = m.w - maxInner - 2;
    const innerMinY = maxInner + 2;
    const innerMaxY = m.h - maxInner - 2;

    const half = cell / 2;
    const isFrustratedHot = curJitter > 0.45;

    for (let y = yStart, gy = 0; y <= yEnd; y += pitch, gy++) {
      const inInnerY = y > innerMinY && y < innerMaxY;
      for (let x = xStart, gx = 0; x <= xEnd; x += pitch, gx++) {
        if (inInnerY && x > innerMinX && x < innerMaxX) continue;

        const { sd, u } = signedDistanceAndPerimeter(x, y, m);
        if (sd < -maxInner || sd > maxOuter) continue;

        const { energy: arcEnergy, hueOffset } = beamEnvelopeAt(u, phase, cfg.beamCount, arcLen);
        // Subtle baseline pixel trace keeps inactive edges softly connected
        const ambient = 0.07 * energyFloor;
        const beamEnergy = Math.max(arcEnergy, ambient);
        if (beamEnergy <= 0.015) continue;

        // Smooth envelope across the beam arc so the skirt runs sleek along the edge
        // rather than bulging into a pointy triangle at the head.
        const shapeProfile = Math.pow(beamEnergy, 0.55);
        const sigma = sd <= 0 ? maxInner * (0.36 + 0.64 * shapeProfile) : maxOuter * (0.28 + 0.72 * shapeProfile);
        const distNorm = Math.abs(sd) / Math.max(0.8, sigma);
        if (distNorm >= 1.1) continue;

        // Tight sharp rim right on the border (`sd` near 0), graceful Bayer dissolve inward,
        // and only sparse micro-dust just outside the silhouette.
        const radialFalloff =
          sd <= 0
            ? Math.exp(-Math.pow(distNorm * 1.42, 1.38))
            : Math.exp(-Math.pow(distNorm * 2.15, 1.55)) * (0.42 + 0.42 * curJitter);
        const density = clamp01(beamEnergy * radialFalloff * (0.82 + 0.42 * curIntensity) * opacity);
        if (density <= 0.03) continue;

        const bayer = BAYER4[((gy & 3) << 2) | (gx & 3)]!;
        const twinkle = cellHash(gx, gy, flickerStep);
        const threshold = bayer * (1 - curJitter * 0.52) + twinkle * (curJitter * 0.52);

        const isRim = sd <= 1.2 && sd >= -Math.max(2.2, cell * 1.05) && beamEnergy > 0.34;
        if (!isRim && density <= threshold * 0.9) continue;

        // Sample palette along perimeter so opposing edges carry distinct complementary hues
        let rgb = samplePalette(curPalette, u * 1.85 + hueOffset * 0.42 + phase * 0.45);
        // High-contrast emerald/cyan stress glints along the outer edge in frustrated state
        if (isFrustratedHot && sd >= -2 && twinkle > 0.87) {
          rgb = [52, 211, 153];
        }

        // White-hot incandescent core right along the border rim on dark surfaces;
        // slightly deeper saturated jewel tones on light surfaces for clean contrast.
        if (dark) {
          const rimProximity = clamp01(1 - Math.abs(sd) / Math.max(2.4, maxInner * 0.32));
          const hot = clamp01(rimProximity * Math.pow(beamEnergy, 0.8) * curCoreHeat);
          if (hot > 0.06) rgb = mixRgb(rgb, WHITE, hot * 0.82);
        } else {
          rgb = [rgb[0] * 0.78, rgb[1] * 0.78, rgb[2] * 0.78];
        }

        const alpha = clamp01((isRim ? 0.98 : 0.35 + 0.65 * density) * opacity);
        ctx.fillStyle = `rgba(${rgb[0] | 0}, ${rgb[1] | 0}, ${rgb[2] | 0}, ${alpha.toFixed(3)})`;
        ctx.fillRect(x - half, y - half, cell, cell);
      }
    }
  };

  const drawSmooth = (
    m: RoundedRectMetrics,
    cfg: BorderBeamRuntimeConfig,
    opacity: number,
  ) => {
    const arcLen = (cfg.beamCount === 1 ? 0.42 : cfg.beamCount === 2 ? 0.34 : 0.26) * (0.85 + 0.3 * curIntensity);
    const segments = 56;
    const baseLine = Math.max(1.25, cfg.borderWidth);

    ctx.lineCap = "round";
    for (let i = 0; i < cfg.beamCount; i++) {
      const head = (phase + i / cfg.beamCount) % 1;
      for (let s = 0; s < segments; s++) {
        const t0 = s / segments; // 0 = tail, 1 = head
        const t1 = (s + 1) / segments;
        const u0 = (head - (1 - t0) * arcLen + 1) % 1;
        const u1 = (head - (1 - t1) * arcLen + 1) % 1;
        const p0 = pointOnPerimeter(u0, m);
        const p1 = pointOnPerimeter(u1, m);
        const energy = t1 * t1;
        let rgb = samplePalette(curPalette, u1 * 1.7 + (i / cfg.beamCount) * 0.4 + phase * 0.4);
        if (dark && t1 > 0.72) {
          rgb = mixRgb(rgb, WHITE, ((t1 - 0.72) / 0.28) * curCoreHeat * 0.85);
        } else if (!dark) {
          rgb = [rgb[0] * 0.85, rgb[1] * 0.85, rgb[2] * 0.85];
        }
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineWidth = baseLine * (0.45 + 0.9 * energy);
        ctx.strokeStyle = `rgba(${rgb[0] | 0}, ${rgb[1] | 0}, ${rgb[2] | 0}, ${(energy * opacity).toFixed(3)})`;
        ctx.stroke();
      }
    }
  };

  const drawSparks = (dt: number) => {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i]!;
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-dt * 2.4);
      sp.vx *= drag;
      sp.vy *= drag;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;

      const t = sp.life / sp.maxLife;
      const alpha = (1 - t) * (1 - t);
      const rgb = dark && t < 0.25 ? mixRgb(sp.rgb, WHITE, (1 - t / 0.25) * 0.55) : sp.rgb;
      ctx.fillStyle = `rgba(${rgb[0] | 0}, ${rgb[1] | 0}, ${rgb[2] | 0}, ${alpha.toFixed(3)})`;
      ctx.fillRect(sp.x - sp.size / 2, sp.y - sp.size / 2, sp.size, sp.size);
    }
  };

  const draw = (dt: number) => {
    if (width < 2 || height < 2) return;
    const cfg = readConfig();
    const live = readLiveMood?.() ?? null;
    const activeMood = live ? live.mood : cfg.mood;
    const profile = MOOD_PROFILES[activeMood];
    const targetPalette = resolveTargetPalette(cfg, activeMood);
    const targetIntensity = clamp01(live ? live.intensity : (cfg.intensity ?? profile.defaultIntensity));
    const targetOpacity = cfg.state === "completed" ? 0 : cfg.state === "idle" ? 0.36 : 1;

    const metrics = roundedRectMetrics(width, height, radius);

    // Trigger completion dither dispersal on transition from active/idle -> completed
    if (prevState !== "completed" && cfg.state === "completed") {
      spawnCompletionBurst(metrics, cfg);
    }
    prevState = cfg.state;

    // Ease colours & dynamics smoothly (instant on reduced motion or first static paint)
    const ease = reduce || dt <= 0 ? 1 : Math.min(1, dt * 4.5);
    for (let i = 0; i < 4; i++) {
      curPalette[i] = mixRgb(curPalette[i]!, targetPalette[i]!, ease);
    }
    curIntensity += (targetIntensity - curIntensity) * ease;
    curSpread += (profile.spread - curSpread) * ease;
    curJitter += (profile.jitter - curJitter) * ease;
    curCoreHeat += (profile.coreHeat - curCoreHeat) * ease;
    curSpeed += (profile.speed - curSpeed) * ease;
    curOpacity += (targetOpacity - curOpacity) * (reduce || dt <= 0 ? 1 : Math.min(1, dt * 6.5));

    if (!reduce && !cfg.paused && dt > 0) {
      clock += dt;
      const stateSpeedMul = cfg.state === "idle" ? 0.38 : 1;
      const intensitySpeedMul = 0.72 + 0.65 * curIntensity;
      phase = (phase + curSpeed * cfg.speed * stateSpeedMul * intensitySpeedMul * dt) % 1;
    }

    ctx.setTransform(dpr, 0, 0, dpr, BLEED * dpr, BLEED * dpr);
    ctx.clearRect(-BLEED, -BLEED, width + BLEED * 2, height + BLEED * 2);

    if (curOpacity > 0.015) {
      if (cfg.variant === "smooth") drawSmooth(metrics, cfg, curOpacity);
      else drawDither(metrics, cfg, curOpacity);
    }
    if (sparks.length > 0) {
      drawSparks(reduce || cfg.paused ? 0 : dt);
    }

    if (gctx && glowCanvas) {
      gctx.setTransform(1, 0, 0, 1, 0, 0);
      gctx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
      gctx.drawImage(beamCanvas, 0, 0);
    }
  };

  const needsAnimation = (): boolean => {
    if (destroyed || !visible || document.hidden) return false;
    const cfg = readConfig();
    if (reduce || cfg.paused) return false;
    if (cfg.state === "completed" && sparks.length === 0 && curOpacity <= 0.015) return false;
    return true;
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.06, (now - last) / 1000) : 1 / 60;
    last = now;
    draw(dt);
    if (needsAnimation()) raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (destroyed) return;
    if (reduce) {
      draw(0);
      return;
    }
    if (!raf && needsAnimation()) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!needsAnimation()) {
      draw(0);
    }
  };

  measure();
  draw(0);

  const ro =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          measure();
          draw(0);
        })
      : null;
  ro?.observe(host);

  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          if (visible) start();
        })
      : null;
  io?.observe(host);

  const onVisibility = () => {
    if (!document.hidden) start();
  };
  document.addEventListener("visibilitychange", onVisibility);

  // Re-evaluate theme if the document theme attribute toggles
  const mo =
    typeof MutationObserver !== "undefined"
      ? new MutationObserver(() => {
          dark = detectDarkSurface(host, readConfig().theme);
          if (glowCanvas) glowCanvas.dataset.tone = dark ? "dark" : "light";
          draw(0);
        })
      : null;
  mo?.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

  start();

  return {
    wake() {
      if (destroyed) return;
      measure();
      start();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      mo?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
