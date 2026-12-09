import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { GlowPrompt, GlowPromptChip } from "./glow-prompt";
import { levelAt, waveAt } from "./pixel-glow";

describe("GlowPrompt", () => {
  it("sends on Enter, adds a line on Shift+Enter, and clears itself when uncontrolled", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { container } = render(
      <GlowPrompt onSubmit={onSubmit} leading={<GlowPromptChip>Files</GlowPromptChip>} hint="Start from a screenshot" />,
    );
    const box = screen.getByRole("textbox", { name: "Prompt" });
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();

    await user.type(box, "A pricing page{Shift>}{Enter}{/Shift}with a toggle");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(box).toHaveValue("A pricing page\nwith a toggle");

    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("A pricing page\nwith a toggle");
    expect(box).toHaveValue("");
    expect(screen.getByText("Start from a screenshot")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("ignores Enter on an empty prompt", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<GlowPrompt onSubmit={onSubmit} />);
    await user.type(screen.getByRole("textbox"), "   {Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("while working, swaps send for stop, announces it and holds new submits", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    render(<GlowPrompt value="Draft the follow-ups" onSubmit={onSubmit} working onStop={onStop} />);
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Working on it");

    await user.type(screen.getByRole("textbox"), "{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledOnce();
  });

  it("an icon-only chip keeps its accessible name", () => {
    render(<GlowPromptChip icon={<svg />} aria-label="Attach a link" />);
    expect(screen.getByRole("button", { name: "Attach a link" })).toHaveAttribute("data-icon-only", "true");
  });
});

describe("pixel glow", () => {
  it("keeps the wave between 0 and 1 everywhere", () => {
    for (let u = 0; u <= 1; u += 0.05) for (let t = 0; t < 20; t += 0.7) {
      const v = waveAt(u, t);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it("reads levels across the width, interpolating between them", () => {
    const levels = [0, 1, 0.5];
    expect(levelAt(levels, 0)).toBe(0);
    expect(levelAt(levels, 0.5)).toBe(1);
    expect(levelAt(levels, 0.25)).toBeCloseTo(0.5);
    expect(levelAt(levels, 1)).toBe(0.5);
    expect(levelAt([], 0.3)).toBe(0);
  });
});
