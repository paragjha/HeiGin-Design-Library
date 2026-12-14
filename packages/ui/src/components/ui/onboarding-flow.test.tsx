import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { OnboardingFlow } from "./onboarding-flow";

describe("OnboardingFlow", () => {
  it("announces each step, navigates both ways and finishes from the keyboard", async () => {
    const user = userEvent.setup();
    const finish = vi.fn();
    const dismiss = vi.fn();
    const { container } = render(<OnboardingFlow steps={[{ title: "Welcome" }, { title: "Ready" }]}
      onFinish={finish} onDismiss={dismiss} />);
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: /Step 2 of 2.*Ready/ })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Previous step" }));
    await user.keyboard("{Enter}{Enter}");
    expect(finish).toHaveBeenCalledOnce();
    await user.keyboard("{Escape}");
    expect(dismiss).toHaveBeenCalledOnce();
  });

  it("does not advance from a disabled screen", async () => {
    const finish = vi.fn();
    render(<OnboardingFlow steps={[{ title: "Name", disabled: true, content: <input aria-label="Name" /> }]}
      onFinish={finish} />);
    await userEvent.type(screen.getByRole("textbox"), "{Enter}");
    expect(screen.getByRole("button")).toBeDisabled();
    expect(finish).not.toHaveBeenCalled();
  });
});
