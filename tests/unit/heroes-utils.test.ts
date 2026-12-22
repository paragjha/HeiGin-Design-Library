import { afterEach, describe, expect, it, vi } from "vitest";
import { noise2, playScene, smoothstep } from "../../templates/heroes/lib/heroes-utils";

describe("noise2", () => {
  it("stays between 0 and 1, repeats, and has no seams at whole numbers", () => {
    for (let i = 0; i < 400; i++) {
      const [x, y] = [i * 0.37 - 60, i * 0.21 - 30];
      const v = noise2(x, y);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
      expect(noise2(x, y)).toBe(v);
    }
    expect(Math.abs(noise2(3 - 1e-6, 0.5) - noise2(3, 0.5))).toBeLessThan(1e-4);
  });
});

it("smoothstep clamps outside its range", () => {
  expect([smoothstep(2, 4, 1), smoothstep(2, 4, 3), smoothstep(2, 4, 9)]).toEqual([0, 0.5, 1]);
});

describe("playScene", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("under reduced motion draws one still and never starts a loop", () => {
    let resized: () => void = () => {};
    let seen: (e: { isIntersecting: boolean }[]) => void = () => {};
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { resized = cb; } observe() {} disconnect() {} });
    vi.stubGlobal("IntersectionObserver", class { constructor(cb: typeof seen) { seen = cb; } observe() {} disconnect() {} });
    const el = document.createElement("div");
    Object.defineProperties(el, { clientWidth: { value: 300 }, clientHeight: { value: 200 } });
    const resize = vi.fn();
    const draw = vi.fn();
    playScene(el, 24, resize, draw);
    resized();
    resized(); // same size: nothing to redo
    seen([{ isIntersecting: true }]);
    expect(resize).toHaveBeenCalledExactlyOnceWith(300, 200);
    expect(draw).toHaveBeenCalledTimes(1);
    expect(raf).not.toHaveBeenCalled();
  });
});
