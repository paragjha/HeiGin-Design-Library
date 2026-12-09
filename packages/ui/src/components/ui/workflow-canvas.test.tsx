import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import {
  buildBezierWire,
  buildElectricArc,
  WorkflowCanvas,
  type WorkflowNode,
} from "./workflow-canvas";

const NODES: WorkflowNode[] = [
  {
    id: "prompt",
    title: "Prompt",
    kind: "prompt",
    x: 24,
    y: 24,
    promptText: "A quiet world, in vivid color. Soft light, subtle textures, a little unexpected magic.",
    outputs: [{ id: "conditioning", label: "conditioning" }],
  },
  {
    id: "noise",
    title: "Random noise",
    kind: "noise",
    x: 24,
    y: 210,
    meta: "432512",
    outputs: [{ id: "noise", label: "noise" }],
  },
  {
    id: "sampler",
    title: "Sampler",
    kind: "sampler",
    x: 64,
    y: 330,
    meta: "euler · 24 steps",
    outputs: [{ id: "sampler", label: "sampler" }],
  },
  {
    id: "processing",
    title: "Processing",
    kind: "processor",
    x: 420,
    y: 64,
    inputs: [
      { id: "conditioning", label: "conditioning" },
      { id: "noise", label: "noise" },
      { id: "sampler", label: "sampler" },
    ],
  },
];

describe("WorkflowCanvas", () => {
  it("connects ports via click/keyboard, updates readiness status, and unplugs cleanly", async () => {
    const user = userEvent.setup();
    const onEdgesChange = vi.fn();
    const { container } = render(<WorkflowCanvas nodes={NODES} onEdgesChange={onEdgesChange} />);

    expect(screen.getByText("Awaiting inputs")).toBeInTheDocument();

    // Wire all 3 outputs into Processing inputs
    await user.click(screen.getByRole("button", { name: "Output port conditioning on Prompt" }));
    await user.click(screen.getByRole("button", { name: "Input port conditioning on Processing" }));
    expect(onEdgesChange).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Output port noise on Random noise" }));
    await user.click(screen.getByRole("button", { name: "Input port noise on Processing" }));

    await user.click(screen.getByRole("button", { name: "Output port sampler on Sampler" }));
    await user.click(screen.getByRole("button", { name: "Input port sampler on Processing" }));

    expect(screen.getByText("All inputs ready")).toBeInTheDocument();
    await expectNoAxeViolations(container);

    // Click connected input port to unplug it -> returns to Awaiting inputs
    await user.click(screen.getByRole("button", { name: "Input port noise on Processing, connected" }));
    expect(screen.getByText("Awaiting inputs")).toBeInTheDocument();
  });

  it("generates smooth cubic Bezier wires and deterministic jagged electric snap arcs", () => {
    const wire = buildBezierWire(100, 80, 320, 140);
    expect(wire).toMatch(/^M 100\.0 80\.0 C /);
    expect(wire).toMatch(/320\.0 140\.0$/);

    const arcA = buildElectricArc(200, 100, 260, 110, 5);
    const arcB = buildElectricArc(200, 100, 260, 110, 5);
    const arcC = buildElectricArc(200, 100, 260, 110, 9);
    expect(arcA).toBe(arcB);
    expect(arcA).not.toBe(arcC);
    expect(arcA.startsWith("M 200.0 100.0 L")).toBe(true);
  });
});
