import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { AgentStatus } from "./agent-status";

describe("AgentStatus", () => {
  it("reads as one status line and draws a sprite for every state", async () => {
    const { container, rerender } = render(<AgentStatus status="running" />);
    expect(screen.getByRole("status")).toHaveTextContent("Running code..");
    for (const status of ["thinking", "searching", "writing", "running", "asking"] as const) {
      rerender(<AgentStatus status={status} paused />);
      expect(container.querySelectorAll("rect").length).toBeGreaterThan(0);
    }
    await expectNoAxeViolations(container);
  });

  it("keeps a hidden label when shown as an icon alone", () => {
    render(<AgentStatus status="asking" label={null} />);
    expect(screen.getByRole("status")).toHaveTextContent("Asking you..");
  });
});
