import { describe, expect, it } from "vitest";
import { letterPoses, poseTransform, seg } from "../../templates/playful/lib/playful-utils";

describe("letterPoses", () => {
  it("gives one pose per letter for any name length, the same on every call", () => {
    for (const n of [1, 5, 6, 8, 12]) {
      const a = letterPoses(n, 7);
      expect(a).toHaveLength(n);
      expect(letterPoses(n, 7)).toEqual(a);
    }
  });

  it("keeps tilts and stretches readable", () => {
    for (const p of letterPoses(8, 3)) {
      expect(Math.abs(p.rotate)).toBeLessThanOrEqual(6);
      expect(Math.abs(p.skew)).toBeLessThanOrEqual(9);
      expect(p.scaleY).toBeGreaterThan(0.7);
      expect(p.scaleY).toBeLessThan(1.3);
    }
  });

  it("is straight at amount 0", () => {
    const t = poseTransform(letterPoses(5, 7)[2]!, 0);
    expect(t).toContain("rotate(0.00deg)");
    expect(t).toContain("skewY(0.00deg)");
  });
});

describe("seg", () => {
  it("maps a window of progress to 0..1", () => {
    expect(seg(0, 0.2, 0.4)).toBe(0);
    expect(seg(0.3, 0.2, 0.4)).toBeCloseTo(0.5);
    expect(seg(1, 0.2, 0.4)).toBe(1);
  });
});
