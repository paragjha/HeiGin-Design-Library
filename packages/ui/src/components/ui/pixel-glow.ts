// The rainbow pixel equalizer shared by GlowPrompt and Dictation: columns of square dots whose
// heights follow a wave (or measured levels, such as a microphone), coloured across the hue wheel,
// with a blurred copy drawn behind for the glow. Not a component of its own.

/** One dot is CELL px square, on a PITCH px grid (CSS pixels). */
export const CELL = 4;
export const PITCH = 6;

export interface PixelGlowState {
  /** 0–1: how lively the wave is. The drawn value eases toward it. */
  energy: number;
  /** How fast the colours slide along, in degrees of hue per second. */
  drift: number;
  /** Measured levels, 0–1, spread across the columns in place of the wave (for example microphone bands). */
  levels?: ArrayLike<number> | null;
}

/** The wave's height at position u (0–1 across) and time t (seconds), 0–1. */
export function waveAt(u: number, t: number): number {
  const v = 0.5 + 0.24 * Math.sin(u * 6.1 + t * 0.9) + 0.16 * Math.sin(u * 13.7 - t * 1.4) + 0.1 * Math.sin(u * 29.3 + t * 2.3);
  return Math.min(1, Math.max(0, v));
}

/** The level for position u (0–1) from a list of levels, read with linear interpolation. */
export function levelAt(levels: ArrayLike<number>, u: number): number {
  const n = levels.length;
  if (!n) return 0;
  const x = Math.min(n - 1, Math.max(0, u * (n - 1)));
  const i = Math.floor(x);
  const a = levels[i] ?? 0;
  const b = levels[Math.min(n - 1, i + 1)] ?? a;
  return Math.min(1, Math.max(0, a + (b - a) * (x - i)));
}

/**
 * Draws the equalizer into `canvas` (and its blurred twin `glow`, if given) every frame until the
 * returned function is called. Reads its state through `read` each frame, so callers keep it in a
 * ref. Pauses while off screen or in a background tab; under reduced motion it redraws a few times
 * a second, without the colour drift, so measured levels still show.
 */
export function startPixelGlow(canvas: HTMLCanvasElement, glow: HTMLCanvasElement | null, read: () => PixelGlowState): () => void {
  const ctx = canvas.getContext?.("2d") ?? null;
  if (!ctx) return () => undefined; // no canvas (tests, very old browsers): the CSS fallback shows
  const gctx = glow?.getContext?.("2d") ?? null;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  let width = 0;
  let height = 0;
  let heights = new Float32Array(0);
  let fresh = true; // new columns start at their resting height instead of growing in from nothing
  let energy = read().energy;
  let hue = 0;
  let last = 0;
  let clock = 0;
  let raf = 0;
  let visible = true;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    for (const c of [canvas, glow]) {
      if (!c) continue;
      c.width = Math.max(1, Math.round(width * dpr));
      c.height = Math.max(1, Math.round(height * dpr));
    }
    const cols = Math.max(1, Math.floor(width / PITCH));
    if (cols !== heights.length) {
      heights = new Float32Array(cols);
      fresh = true;
    }
  };

  const draw = (dt: number) => {
    const state = read();
    // reduced motion: one fixed, still wave (measured levels below still show)
    energy = reduce ? 0.5 : energy + (state.energy - energy) * Math.min(1, dt * 3);
    if (!reduce) hue = (hue + state.drift * dt) % 360;
    const cols = heights.length;
    const rows = Math.max(1, Math.floor(height / PITCH));
    const levels = state.levels && state.levels.length ? state.levels : null;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const left = (width - cols * PITCH + (PITCH - CELL)) / 2;
    for (let c = 0; c < cols; c++) {
      const u = cols > 1 ? c / (cols - 1) : 0.5;
      const target = levels ? 0.06 + 0.94 * levelAt(levels, u) : waveAt(u, clock) * (0.34 + 0.66 * energy);
      // levels rise quickly and fall slowly, like a meter; the wave just eases
      const k = reduce || fresh ? 1 : levels ? Math.min(1, dt * (target > heights[c]! ? 18 : 5)) : Math.min(1, dt * 6);
      heights[c]! += (target - heights[c]!) * k;
      const lit = Math.max(1, Math.round(heights[c]! * rows));
      const colour = `hsl(${(30 + u * 300 + hue) % 360} 92% 62%)`;
      ctx.fillStyle = colour;
      for (let r = 0; r < lit; r++) {
        ctx.globalAlpha = r === lit - 1 ? 1 : 0.95 - 0.55 * (r / rows);
        ctx.fillRect(left + c * PITCH, height - (r + 1) * PITCH, CELL, CELL);
      }
    }
    ctx.globalAlpha = 1;
    fresh = false;

    if (gctx && glow) {
      gctx.setTransform(1, 0, 0, 1, 0, 0);
      gctx.clearRect(0, 0, glow.width, glow.height);
      gctx.drawImage(canvas, 0, 0);
    }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    if (reduce && last && now - last < 125) {
      raf = requestAnimationFrame(frame);
      return;
    }
    last = now;
    if (!reduce) clock += dt; // reduced motion: the wave holds still; measured levels still update
    draw(dt);
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (!raf && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };

  resize();
  draw(1 / 60);
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => (resize(), draw(0))) : null;
  ro?.observe(canvas);
  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          if (visible) start();
        })
      : null;
  io?.observe(canvas);
  const onVisibility = () => start();
  document.addEventListener("visibilitychange", onVisibility);
  start();

  return () => {
    cancelAnimationFrame(raf);
    ro?.disconnect();
    io?.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
