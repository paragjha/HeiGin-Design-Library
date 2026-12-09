import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { BorderBeam } from "./border-beam";
import {
  beamEnvelopeAt,
  createMoodTracker,
  MOOD_PROFILES,
  moodFromScore,
  pointOnPerimeter,
  roundedRectMetrics,
  samplePalette,
  signedDistanceAndPerimeter,
} from "./border-beam-engine";

describe("BorderBeam", () => {
  it("wraps children without interfering with interactions or accessibility", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const ref = React.createRef<HTMLDivElement>();

    const { container } = render(
      <BorderBeam ref={ref} mood="focused" variant="dither" state="active">
        <div>
          <p>Generate a video of Porsche car racing in 1980</p>
          <button type="button" onClick={onClick}>
            Generating…
          </button>
        </div>
      </BorderBeam>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveAttribute("data-mood", "focused");
    expect(ref.current).toHaveAttribute("data-variant", "dither");
    expect(ref.current).toHaveAttribute("data-state", "active");
    expect(ref.current).not.toHaveAttribute("aria-hidden");

    const canvases = container.querySelectorAll("canvas");
    expect(canvases).toHaveLength(2);
    for (const c of canvases) {
      expect(c).toHaveAttribute("aria-hidden", "true");
    }

    await user.click(screen.getByRole("button", { name: "Generating…" }));
    expect(onClick).toHaveBeenCalledOnce();

    await expectNoAxeViolations(container);
  });

  it("supports overlay mode when rendered without children", async () => {
    const { container } = render(
      <div style={{ position: "relative", borderRadius: 16 }}>
        <span>Card body</span>
        <BorderBeam variant="smooth" mood="excited" state="idle" data-testid="overlay-beam" />
      </div>,
    );

    const overlay = screen.getByTestId("overlay-beam");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay).toHaveAttribute("data-variant", "smooth");
    expect(overlay).toHaveAttribute("data-mood", "excited");
    expect(overlay).toHaveAttribute("data-state", "idle");

    await expectNoAxeViolations(container);
  });

  it("updates state attributes when transitioning from active to completed", () => {
    const { rerender } = render(
      <BorderBeam state="active" mood="neutral" inline data-testid="pill-beam">
        <span>Generating…</span>
      </BorderBeam>,
    );
    expect(screen.getByTestId("pill-beam")).toHaveAttribute("data-state", "active");

    rerender(
      <BorderBeam state="completed" mood="neutral" inline data-testid="pill-beam">
        <span>Completed</span>
      </BorderBeam>,
    );
    expect(screen.getByTestId("pill-beam")).toHaveAttribute("data-state", "completed");
  });

  it("tracks live mood in adaptive mode and reports readings via onMoodChange", () => {
    const onMoodChange = vi.fn();
    render(
      <BorderBeam adaptive onMoodChange={onMoodChange} data-testid="adaptive-beam">
        <div>Prompt card</div>
      </BorderBeam>,
    );

    const root = screen.getByTestId("adaptive-beam");
    expect(root).toHaveAttribute("data-adaptive", "true");
    expect(root).toHaveAttribute("data-mood", "neutral");
    expect(onMoodChange).toHaveBeenCalledWith({ mood: "neutral", intensity: 0.05 });

    // Rapid clicks simulate frustration escalation
    act(() => {
      for (let i = 0; i < 6; i++) {
        fireEvent.pointerDown(window);
      }
    });

    const latest = onMoodChange.mock.calls.at(-1)?.[0];
    expect(latest).toBeDefined();
    expect(latest.intensity).toBeGreaterThanOrEqual(0.72);
    expect(latest.mood).toBe("frustrated");
    expect(root).toHaveAttribute("data-mood", "frustrated");
  });
});

describe("border-beam geometry and mood engine", () => {
  it("clamps pill corner radius to half the shortest dimension", () => {
    const pill = roundedRectMetrics(240, 48, 9999);
    expect(pill.r).toBe(24);
    expect(pill.by).toBe(0);
    expect(pill.perimeter).toBeCloseTo(2 * (240 - 48) + 2 * Math.PI * 24, 4);
  });

  it("maps perimeter points back to zero signed distance and matching arc coordinate", () => {
    for (const [w, h, r] of [
      [320, 140, 20],
      [220, 44, 9999],
      [120, 120, 0],
    ] as const) {
      const m = roundedRectMetrics(w, h, r);
      for (let i = 0; i < 32; i++) {
        const u = i / 32;
        const pt = pointOnPerimeter(u, m);
        const res = signedDistanceAndPerimeter(pt.x, pt.y, m);
        expect(Math.abs(res.sd)).toBeLessThan(1e-3);
        const delta = Math.min(Math.abs(res.u - u), 1 - Math.abs(res.u - u));
        expect(delta).toBeLessThan(1e-3);
      }
    }
  });

  it("distinguishes inside (< 0) and outside (> 0) signed distances", () => {
    const m = roundedRectMetrics(200, 100, 16);
    expect(signedDistanceAndPerimeter(100, 50, m).sd).toBeLessThan(0);
    expect(signedDistanceAndPerimeter(-10, 50, m).sd).toBeCloseTo(10, 4);
    expect(signedDistanceAndPerimeter(100, -8, m).sd).toBeCloseTo(8, 4);
  });

  it("keeps beam envelope peak at the beam head and bounded in [0, 1]", () => {
    const atHead = beamEnvelopeAt(0.25, 0.25, 2, 0.35);
    expect(atHead.energy).toBeCloseTo(1, 4);

    for (let u = 0; u < 1; u += 0.02) {
      const { energy } = beamEnvelopeAt(u, 0.4, 3, 0.28);
      expect(energy).toBeGreaterThanOrEqual(0);
      expect(energy).toBeLessThanOrEqual(1);
    }
  });

  it("samples cyclic palettes cleanly across arbitrary wrapping positions", () => {
    const palette = MOOD_PROFILES.neutral.palette;
    expect(samplePalette(palette, 0)).toEqual(palette[0]);
    expect(samplePalette(palette, 1)).toEqual(palette[0]);
    expect(samplePalette(palette, -0.75)).toEqual(palette[1]);
  });

  it("escalates mood on erratic cursor reversals and decays calmly when idle", () => {
    const tracker = createMoodTracker(0.05);
    expect(tracker.read()).toEqual({ mood: "neutral", intensity: 0.05 });

    // Erratic high-velocity back-and-forth shaking
    let t = 100;
    for (let i = 0; i < 12; i++) {
      const x = i % 2 === 0 ? 100 : 280;
      tracker.recordMove(x, 100, t);
      t += 40;
    }
    const peak = tracker.read();
    expect(peak.intensity).toBeGreaterThanOrEqual(0.72);
    expect(peak.mood).toBe("frustrated");

    // Idle decay returns smoothly toward neutral baseline
    for (let i = 0; i < 40; i++) tracker.tick(0.2);
    const settled = tracker.read();
    expect(settled.mood).toBe("neutral");
    expect(settled.intensity).toBeLessThan(0.12);
  });

  it("maps intensity thresholds monotonically to moods", () => {
    expect(moodFromScore(0.05)).toBe("neutral");
    expect(moodFromScore(0.3)).toBe("focused");
    expect(moodFromScore(0.6)).toBe("excited");
    expect(moodFromScore(0.86)).toBe("frustrated");
  });
});
