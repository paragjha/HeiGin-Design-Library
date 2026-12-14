import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { DottedChart } from "./dotted-chart";

const data = ["Jan", "Feb", "Mar"].map((label, value) => ({ label, value }));

describe("DottedChart", () => {
  it.each(["area", "line", "bar", "pie", "radar"] as const)("exposes %s values by keyboard", async (variant) => {
    const user = userEvent.setup();
    const { container } = render(<DottedChart label="Leads" data={data} variant={variant} />);
    const plot = screen.getByRole("slider", { name: "Leads" });
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(plot).toHaveAttribute("aria-valuetext", "Feb, 1");
    await user.keyboard("{End}{ArrowRight}");
    expect(plot).toHaveAttribute("aria-valuenow", "3");
    await user.keyboard("{Home}");
    expect(plot).toHaveAttribute("aria-valuetext", "Jan, 0");
    await expectNoAxeViolations(container);
  });

  it("avoids invalid geometry for empty and zero-sum pie data", () => {
    const { rerender } = render(<DottedChart label="Leads" data={[]} />);
    expect(screen.getByText(/No data/)).toBeInTheDocument();
    rerender(<DottedChart label="Leads" variant="pie" data={[data[0]!]} />);
    expect(screen.queryByRole("slider")).toBeNull();
  });
});
