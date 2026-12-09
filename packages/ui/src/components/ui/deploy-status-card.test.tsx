import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { DeployStatusCard, matrixNoise, type DeployStep } from "./deploy-status-card";

const ACTIVE_STEPS: DeployStep[] = [
  { id: "init", label: "Initializing", status: "completed", duration: "2.4s" },
  { id: "clone", label: "Cloning", status: "completed", duration: "1.9s" },
  { id: "install", label: "Installing", status: "completed", duration: "3.8s" },
  {
    id: "build",
    label: "Building",
    status: "active",
    tone: "amber",
    progress: 0.62,
    duration: "2s",
    timestamp: "11:34:35.352",
    log: 'Running "next build"',
  },
  { id: "deploy", label: "Deploying", status: "pending" },
];

describe("DeployStatusCard", () => {
  it("renders stacked ancestors, active progress bar and terminal log with no axe violations", async () => {
    const { container } = render(<DeployStatusCard steps={ACTIVE_STEPS} />);
    const ancestors = screen.getByRole("list", { name: "Completed steps" });
    expect(within(ancestors).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("heading", { name: "Building" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Building" })).toHaveAttribute("aria-valuenow", "62");
    expect(screen.getByText('Running "next build"')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("marks failed state cleanly and announces failure", async () => {
    const failedSteps: DeployStep[] = ACTIVE_STEPS.map((s) =>
      s.id === "build"
        ? { ...s, status: "failed", progress: 0.45, duration: "2s", log: "Building failed after 2.6s" }
        : s,
    );
    const { container } = render(<DeployStatusCard steps={failedSteps} />);
    expect(screen.getByRole("region", { name: "Deployment status" })).toHaveAttribute("data-status", "failed");
    expect(screen.getByText("Building failed after 2.6s")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Building: failed");
    await expectNoAxeViolations(container);
  });

  it("transitions to Deployed summary pills when every step completes", async () => {
    const doneSteps: DeployStep[] = ACTIVE_STEPS.map((s) => ({
      ...s,
      status: "completed",
      duration: s.duration ?? "2.7s",
    }));
    const { container } = render(
      <DeployStatusCard
        steps={doneSteps}
        completedDuration="15s"
        completedTimestamp="11:34:27.231"
        completedLog="Ready in 15s"
      />,
    );
    expect(screen.getByRole("heading", { name: "Deployed" })).toBeInTheDocument();
    const pills = screen.getByRole("list", { name: "Step durations" });
    expect(within(pills).getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByText("Ready in 15s")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("keeps matrixNoise bounded in [0, 1]", () => {
    for (let c = 0; c < 12; c++) {
      for (let r = 0; r < 6; r++) {
        const v = matrixNoise(c, r, 3);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
});
