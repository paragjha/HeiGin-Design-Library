import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before `a`, 1 after `b`, linear in between. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A seeded random source (mulberry32): the same seed gives the same numbers on every load. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type LetterPose = { rotate: number; skew: number; scaleY: number; scaleX: number; y: number };

/**
 * How each letter of the wordmark leans at full warp: a tilt, a shear, a stretch and a lift, drawn
 * from the seed. Scale `amount` (0 straight, 1 the brand's warp, 2 wild) to animate between them.
 */
export function letterPoses(count: number, seed: number): LetterPose[] {
  const r = seeded(seed * 9973 + count);
  const phase = r() * Math.PI * 2;
  return Array.from({ length: count }, (_, i) => {
    // heights follow a slow wave so the word reads as one gesture; tilt and shear add the hand-cut feel
    const wave = Math.sin(i * 1.85 + phase);
    return {
      rotate: (r() - 0.5) * 7 + wave * 2.5,
      skew: (r() - 0.5) * 18,
      scaleY: 1 + wave * 0.2 + (r() - 0.5) * 0.1,
      scaleX: 0.94 + r() * 0.1,
      y: -wave * 0.06,
    };
  });
}

export function poseTransform(p: LetterPose, amount: number) {
  const k = amount;
  // condensing stays at full strength so the letters keep their spacing as the warp eases off
  return `translateY(${(p.y * k).toFixed(3)}em) rotate(${(p.rotate * k).toFixed(2)}deg) skewY(${(p.skew * k).toFixed(2)}deg) scale(${p.scaleX.toFixed(3)}, ${(1 + (p.scaleY - 1) * k).toFixed(3)})`;
}

/** Scroll progress through an element taller than the screen: 0 when its top meets the top, 1 when its bottom meets the bottom. */
export function useScrollProgress(ref: React.RefObject<HTMLElement | null>, onProgress: (p: number) => void) {
  const cb = React.useRef(onProgress);
  React.useEffect(() => {
    cb.current = onProgress;
  });
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      cb.current(span > 0 ? clamp01(-r.top / span) : 0);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [ref]);
}

/** True while the element is on screen; used to pause loops nobody can see. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, margin = "0px") {
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(Boolean(e?.isIntersecting)), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return seen;
}
