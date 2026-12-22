import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { AsciiScene, type AsciiSceneName } from "./ascii-scene";
import { SETS, clearGrid, createGrid, dot, resolve, shine, type Grid } from "./ascii-engine";
import { ASCII_SCENES, gustAt, lampAt, treeAt } from "./ascii-scenes";
import { signalAt } from "./ascii-places";

beforeEach(() => void vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)); // jsdom has no canvas

const grid = () => createGrid(120, 60, 0.55 / 60);
const read = (g: Grid) => {
  const codes = new Uint16Array(g.cols * g.rows);
  const pixels = new Uint8ClampedArray(codes.length * 4);
  resolve(g, codes, pixels);
  return { codes, pixels };
};
/** Average brightness of a box of cells, given in shares of the scene. */
const glow = (g: Grid, y0: number, y1: number, x0 = -g.half, x1 = g.half) => {
  const { pixels } = read(g);
  let sum = 0;
  let n = 0;
  for (let i = 0; i < g.cols * g.rows; i++) {
    const x = ((i % g.cols) + 0.5 - g.cols / 2) * g.ux;
    const y = (Math.floor(i / g.cols) + 0.5) / g.rows;
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    sum += pixels[i * 4 + 3]!;
    n++;
  }
  return sum / n;
};
const at = (name: AsciiSceneName, t: number, g = grid()) => {
  ASCII_SCENES[name].paint(g, t);
  return g;
};

describe("the light between cells", () => {
  it("gives a lit cell a brighter colour and a denser character, and leaves far cells alone", () => {
    const g = grid();
    const middle = 30 * g.cols + 60;
    const paint = () => {
      clearGrid(g);
      for (const x of [0.001, 0.4]) dot(g, x, 0.501, [1, 1, 1], 0.2, 0, 0.8);
    };
    paint();
    const before = read(g);
    paint();
    shine(g, 0, 0.5, 0.2, [1, 0.8, 0.5], 0.7);
    const after = read(g);
    const weight = (code: number) => SETS[0].indexOf(String.fromCharCode(code));
    expect(weight(after.codes[middle]!)).toBeGreaterThan(weight(before.codes[middle]!));
    expect(after.pixels[middle * 4 + 3]).toBeGreaterThan(before.pixels[middle * 4 + 3]!);
    const far = 30 * g.cols + Math.floor(60 + 0.4 / g.ux);
    expect(before.codes[far]).not.toBe(32);
    expect(after.codes[far]).toBe(before.codes[far]);
  });
});

describe("the scenes", () => {
  it.each(Object.keys(ASCII_SCENES) as AsciiSceneName[])("%s has something to show in its still, and paints the same second the same way", (name) => {
    const { still } = ASCII_SCENES[name];
    const { codes } = read(at(name, still));
    expect(codes.filter((c) => c !== 32).length).toBeGreaterThan(300);
    expect(read(at(name, still)).codes).toEqual(codes);
  });

  it("lights the water under a burst, and not the water beside it", () => {
    const under = (t: number) => glow(at("fireworks", t), 0.9, 1, -0.1, 0.1);
    expect(under(3.4)).toBeGreaterThan(under(0.2) * 2);
    const g = at("fireworks", 3.4);
    expect(glow(g, 0.9, 1, -0.1, 0.1)).toBeGreaterThan(glow(g, 0.9, 1, 0.45, g.half) * 2);
  });

  it("dims the haze and the snow round the lamp when it stutters, at most twice in any second", () => {
    expect(glow(at("snowfall", 1), 0.2, 0.5, -0.25, 0.1)).toBeGreaterThan(glow(at("snowfall", 6.6), 0.2, 0.5, -0.25, 0.1) * 2);
    let drops = 0;
    for (let t = 4.5; t < 8; t += 0.01) if (lampAt(t) >= 0.5 && lampAt(t + 0.01) < 0.5) drops++;
    expect(drops).toBe(2);
  });

  it("casts the butterfly's gold on red petals", () => {
    const g = at("lily", 0.3);
    const petals = Array.from({ length: g.cols * g.rows }, (_, i) => i).filter((i) => g.own[i * 3]! > 0.3 && g.own[i * 3 + 1]! < g.own[i * 3]! * 0.5 && g.light[i * 3]! > 0.3);
    expect(petals.length).toBeGreaterThan(20);
    const warmed = petals.map((i) => (g.skin[i * 3 + 1]! * g.light[i * 3 + 1]!) / g.own[i * 3 + 1]!);
    expect(warmed.reduce((a, b) => a + b, 0) / warmed.length).toBeGreaterThan(0.25); // green, which red alone doesn't have
  });

  it("grows the tree from the ground up", () => {
    expect(glow(at("tree", 2), 0.2, 0.4, -0.05, 0.05)).toBeLessThan(10);
    expect(glow(at("tree", 7), 0.2, 0.4, -0.05, 0.05)).toBeGreaterThan(60);
  });

  it("holds the tree at a job's progress however long it takes, and saves the lights for the end", () => {
    const grown = (progress: number, t = 3) => {
      const g = grid();
      ASCII_SCENES.tree.paint(g, t, treeAt(progress));
      return g;
    };
    for (const t of [3, 21, 60]) {
      expect(glow(grown(0.5, t), 0.55, 0.8, -0.1, 0.1)).toBeGreaterThan(60); // the bottom half is there
      expect(glow(grown(0.5, t), 0.1, 0.4, -0.1, 0.1)).toBeLessThan(10); // the top half is not
    }
    const lit = (g: Grid) => g.light.reduce((a, b) => a + b, 0);
    expect(lit(grown(0.99))).toBe(0);
    expect(lit(grown(1))).toBeGreaterThan(0);
  });

  // the land close to each scene's lamp, and land of the same kind far from it: y0, y1, x0, x1
  type Box = [y0: number, y1: number, x0: number, x1: number];
  it.each<[AsciiSceneName, number, Box, Box]>([
    ["desk", 1.1, [0.8, 0.9, 0.05, 0.3], [0.62, 0.68, -1, -0.6]],
    ["monitor", 2, [0.8, 0.95, -0.15, 0.15], [0.8, 0.95, -1, -0.7]],
    ["knight", 2.3, [0.8, 0.9, -0.2, 0.3], [0.8, 0.9, -1, -0.8]],
    ["crossing", 1, [0.4, 0.5, 0.12, 0.2], [0.4, 0.5, 0.7, 0.95]],
    ["train", 1.35, [0.5, 0.7, -0.4, -0.34], [0.5, 0.7, -0.5, -0.47]],
    ["lake", 2.4, [0.4, 0.6, -0.95, -0.7], [0.4, 0.6, -0.1, 0.2]],
  ])("shows the land near the %s's lamp, and leaves the rest in the dark", (name, t, near, far) => {
    const g = at(name, t, createGrid(200, 60, 0.55 / 60)); // wide enough to see the dark
    expect(glow(g, ...near)).toBeGreaterThan(glow(g, ...far) * 1.4);
  });

  it("turns the wall the colour of the signal", () => {
    const wall = (t: number) => {
      const g = at("crossing", t);
      const i = (Math.floor(0.45 * g.rows) * g.cols + Math.floor(g.cols / 2 + 0.16 / g.ux)) * 3;
      return [g.light[i]!, g.light[i + 2]!] as const;
    };
    const [red, blue] = wall(1);
    expect(red).toBeGreaterThan(blue * 2);
    const [red2, blue2] = wall(6);
    expect(blue2).toBeGreaterThan(red2 * 2);
  });

  it("never blinks the signal more than twice in a second", () => {
    const drops = Array.from({ length: 1600 }, (_, k) => k / 100).filter((t) => [0, 1].some((n) => signalAt(t)[n]! >= 0.5 && signalAt(t + 0.01)[n]! < 0.5));
    expect(drops.length).toBeGreaterThan(2);
    for (const t of drops) expect(drops.filter((d) => d >= t && d < t + 1).length).toBeLessThanOrEqual(2);
  });

  it("sweeps a car's headlights over the crossing without a jump", () => {
    const wall = Array.from({ length: 90 }, (_, k) => at("crossing", 11 + k / 30).light);
    const steps = wall.slice(1).map((now, k) => now.reduce((sum, v, i) => sum + Math.abs(v - wall[k]![i]!), 0) / now.length);
    expect(Math.max(...steps)).toBeGreaterThan(0.001);
    expect(Math.max(...steps)).toBeLessThan(0.03);
  });

  it("dims the carriage when a pole passes the window", () => {
    const seats = Array.from({ length: 80 }, (_, k) => glow(at("train", k * 0.06), 0.4, 0.8, -0.45, -0.32));
    expect(Math.max(...seats)).toBeGreaterThan(Math.min(...seats) * 1.25);
  });

  it("sends the gust across from left to right", () => {
    const peak = (t: number) => Array.from({ length: 60 }, (_, i) => -0.3 + i * 0.01).reduce((a, x) => (gustAt(x, t) > gustAt(a, t) ? x : a));
    expect(peak(4.8)).toBeGreaterThan(peak(4.3));
  });
});

describe("AsciiScene", () => {
  it("is decoration until it is given a name", async () => {
    const { container, rerender } = render(<AsciiScene scene="snowfall" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    rerender(<AsciiScene scene="lily" aria-label="A butterfly over a lily" />);
    expect(screen.getByRole("img", { name: "A butterfly over a lily" })).not.toHaveAttribute("aria-hidden");
    await expectNoAxeViolations(container);
  });

  it("reports a job's progress, and never says 100 early", async () => {
    const { container, rerender } = render(<AsciiScene scene="tree" progress={0.4} aria-label="Importing contacts" />);
    const bar = screen.getByRole("progressbar", { name: "Importing contacts" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    for (const [progress, now] of [[0.999, "99"], [1, "100"], [7, "100"], [-1, "0"], [0 / 0, "0"]] as const) {
      rerender(<AsciiScene scene="tree" progress={progress} aria-label="Importing contacts" />);
      expect(bar).toHaveAttribute("aria-valuenow", now);
    }
    await expectNoAxeViolations(container);
    rerender(<AsciiScene scene="lily" progress={0.4} aria-label="A lily" />);
    expect(screen.getByRole("img", { name: "A lily" })).not.toHaveAttribute("aria-valuenow");
  });
});
