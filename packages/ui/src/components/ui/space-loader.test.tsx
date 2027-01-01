import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { SpaceLoader, MoonLoader, EclipseLoader, SaturnLoader, BlackHoleLoader, CometLoader, LandingLoader } from "./space-loader";

it("distinguishes unknown progress from a completed job", async () => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const view = render(<SpaceLoader scene="Moon" />);
  const bar = screen.getByRole("progressbar", { name: "Moon" });
  expect(bar).not.toHaveAttribute("aria-valuenow");
  view.rerender(<SpaceLoader scene="Moon" value={51} />);
  expect(bar).toHaveTextContent("51%");
  view.rerender(<SpaceLoader scene="Moon" value={110} />);
  expect(bar).toHaveAttribute("aria-valuenow", "100");
  expect(bar).toHaveTextContent("done");
  await expectNoAxeViolations(view.container);
});

it.each([
  ["Moon", MoonLoader], ["Eclipse", EclipseLoader], ["Saturn", SaturnLoader],
  ["Black hole", BlackHoleLoader], ["Comet", CometLoader], ["Landing", LandingLoader],
] as const)("exports the %s scene independently", (name, Loader) => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  render(<Loader value={37} />);
  expect(screen.getByRole("progressbar", { name })).toHaveAttribute("aria-valuenow", "37");
});
