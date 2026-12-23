import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Seeded random numbers, so generated artwork is the same on every render and on the server. */
export function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Smooth random values between 0 and 1 over a plane: the same place always gives the same value. */
export function noise2(x: number, y: number) {
  const at = (ix: number, iy: number) => {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * ux;
  const bottom = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * ux;
  return top + (bottom - top) * uy;
}

export const smoothstep = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * Runs a canvas scene on `el`: `resize` first and on every size change, then `draw` with the time in
 * seconds, at most `fps` times a second and only while on screen. Under reduced motion it draws one
 * still. Returns `redraw`, for when something the scene uses has loaded, and `stop`.
 */
export function playScene(el: HTMLElement, fps: number, resize: (width: number, height: number) => void, draw: (t: number) => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STILL = 4;
  let raf = 0;
  let last = 0;
  let t = STILL;
  let size = "";
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 1000 / fps - 2) return;
    t += Math.min(0.2, (now - last) / 1000);
    last = now;
    draw(t);
  };
  const ro = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    resize(w, h);
    draw(t);
  });
  const io = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!entry?.isIntersecting || reduce) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  });
  ro.observe(el);
  io.observe(el);
  return {
    redraw: () => {
      if (size) draw(t);
    },
    stop: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    },
  };
}
