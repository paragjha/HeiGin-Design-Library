import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import {
  buildSplinePath,
  computeDeltaPercent,
  SegmentedChart,
  type SegmentedChartPoint,
  type SegmentedChartSeries,
} from "./segmented-chart";

const SERIES: SegmentedChartSeries[] = [
  { id: "revenue", label: "revenue", color: "#8b7cf6" },
  { id: "costs", label: "costs", color: "#eab308" },
];

const DATA: SegmentedChartPoint[] = [
  { shortLabel: "Jan 14", label: "Sun, Jan 14", values: { revenue: 7200, costs: 4800 } },
  { shortLabel: "Jan 17", label: "Wed, Jan 17", values: { revenue: 8800, costs: 4200 } },
  { shortLabel: "Jan 19", label: "Fri, Jan 19", values: { revenue: 6427, costs: 4704 } },
  { shortLabel: "Jan 25", label: "Thu, Jan 25", values: { revenue: 4279, costs: 7088 }, event: "Pricing change" },
  { shortLabel: "Jan 27", label: "Sat, Jan 27", values: { revenue: 5100, costs: 6400 } },
];

describe("SegmentedChart", () => {
  it("renders curves, milestone markers and keyboard scrubbing + range selection with no axe violations", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <SegmentedChart data={DATA} series={SERIES} onSelectionChange={onSelectionChange} />,
    );

    const plot = screen.getByRole("region", { name: /Chart plot area/ });
    plot.focus();

    // Arrow right moves through data points and shows milestone annotation on Jan 25
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(screen.getByTestId("chart-tooltip")).toHaveTextContent("Thu, Jan 25");
    expect(screen.getByTestId("chart-tooltip")).toHaveTextContent("Pricing change");
    expect(screen.getByText("Jan 25")).toBeInTheDocument();

    // Shift + Arrow selects a range and reports percentage delta
    await user.keyboard("{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}");
    expect(screen.getByTestId("chart-selection")).toBeInTheDocument();
    expect(onSelectionChange).toHaveBeenCalled();

    // Escape clears selection
    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("chart-selection")).not.toBeInTheDocument();
    expect(onSelectionChange).toHaveBeenLastCalledWith(null);

    await expectNoAxeViolations(container);
  });

  it("replays and clears active selection when clicking the replay button", async () => {
    const user = userEvent.setup();
    render(<SegmentedChart data={DATA} series={SERIES} />);
    const plot = screen.getByRole("region", { name: /Chart plot area/ });
    plot.focus();
    await user.keyboard("{ArrowRight}{Shift>}{ArrowRight}{/Shift}");
    expect(screen.getByTestId("chart-selection")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Replay chart animation" }));
    expect(screen.queryByTestId("chart-selection")).not.toBeInTheDocument();
  });

  it("computes smooth spline paths and exact percentage deltas", () => {
    const path = buildSplinePath([
      { x: 0, y: 100 },
      { x: 50, y: 40 },
      { x: 100, y: 80 },
    ]);
    expect(path.startsWith("M 0.0 100.0 C")).toBe(true);
    expect(computeDeltaPercent(100, 60)).toBeCloseTo(-40, 4);
    expect(computeDeltaPercent(50, 75)).toBeCloseTo(50, 4);
    expect(computeDeltaPercent(0, 0)).toBe(0);
  });
});
