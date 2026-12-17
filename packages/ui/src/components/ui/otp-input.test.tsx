import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { OtpInput } from "./otp-input";
import { glyphPoints, GLYPH_POINTS } from "./otp-glyphs";

describe("OtpInput", () => {
  it("takes digits only, fills from the left and reports the full code", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const { container } = render(<OtpInput onComplete={onComplete} />);
    const field = screen.getByRole("textbox", { name: "One-time code" });
    await user.type(field, "12a3456");
    expect(field).toHaveValue("123456");
    expect(onComplete).toHaveBeenCalledWith("123456");
    await user.type(field, "{Backspace}");
    expect(field).toHaveValue("12345");
    await expectNoAxeViolations(container);
  });

  it("announces the status and clears itself after an error", async () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const { rerender } = render(<OtpInput value="123456" onChange={onChange} />);
    rerender(<OtpInput value="123456" onChange={onChange} status="error" clearOnError={500} />);
    expect(screen.getByRole("status")).toHaveTextContent("didn't work");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    vi.advanceTimersByTime(500);
    expect(onChange).toHaveBeenCalledWith("");
    vi.useRealTimers();
  });

  it("draws every glyph with the same number of points so they can morph", () => {
    for (const g of ["dash", "check", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const) {
      expect(glyphPoints(g)).toHaveLength(GLYPH_POINTS);
    }
  });
});
