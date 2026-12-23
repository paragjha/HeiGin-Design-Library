import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { HoldDeleteButton } from "./hold-delete-button";
import { HoldToConfirm } from "./hold-to-confirm";
import { cellLit, lettersLeft, stepHold } from "./use-hold";

beforeEach(() => void vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)); // jsdom has no canvas

describe("hold progress", () => {
  it("rises while held, drains when released and stays within 0 and 1", () => {
    expect(stepHold(0, true, 500, 1000, 200)).toBe(0.5);
    expect(stepHold(0.5, false, 50, 1000, 200)).toBe(0.25);
    expect(stepHold(0.9, true, 500, 1000, 200)).toBe(1);
    expect(stepHold(0.1, false, 500, 1000, 200)).toBe(0);
  });

  it("types the whole label away before the hold ends", () => {
    expect(lettersLeft(0, 14)).toBe(14);
    expect(lettersLeft(0.4, 14)).toBeLessThan(14);
    expect(lettersLeft(0.9, 14)).toBe(0);
  });

  it("dithers a segment from empty to solid", () => {
    const lit = (fill: number) => Array.from({ length: 16 }, (_, i) => cellLit(i % 4, Math.floor(i / 4), fill)).filter(Boolean).length;
    expect([lit(0), lit(0.5), lit(1)]).toEqual([0, 8, 16]);
  });
});

describe.each([
  ["HoldDeleteButton", (cb: () => void) => <HoldDeleteButton label="Delete deal" holdMs={600} onDelete={cb} />, "Delete deal"],
  ["HoldToConfirm", (cb: () => void) => <HoldToConfirm label="Hold to delete" doneLabel="Deleted" holdMs={600} onConfirm={cb} />, "Hold to delete"],
] as const)("%s", (_, ui, name) => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout", "clearTimeout"] }));
  afterEach(() => void vi.useRealTimers());
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

  it("fires after a full pointer hold, and not after a short one", () => {
    const done = vi.fn();
    render(ui(done));
    const button = screen.getByRole("button", { name });
    fireEvent.pointerDown(button, { button: 0 });
    wait(300);
    fireEvent.pointerUp(button);
    wait(1500);
    expect(done).not.toHaveBeenCalled();
    fireEvent.pointerDown(button, { button: 0 });
    wait(900);
    expect(done).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent(/deleted/i);
  });

  it("works with the keyboard and stops when the key comes up", () => {
    const done = vi.fn();
    render(ui(done));
    const button = screen.getByRole("button", { name });
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: "Enter", repeat: true });
    wait(300);
    fireEvent.keyUp(button, { key: "Enter" });
    wait(1000);
    expect(done).not.toHaveBeenCalled();
    fireEvent.keyDown(button, { key: " " });
    wait(900);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("does nothing while disabled", () => {
    const done = vi.fn();
    render(name === "Delete deal" ? <HoldDeleteButton label={name} disabled onDelete={done} /> : <HoldToConfirm label={name} disabled onConfirm={done} />);
    fireEvent.pointerDown(screen.getByRole("button", { name }), { button: 0 });
    wait(3000);
    expect(done).not.toHaveBeenCalled();
  });
});

it("undoes a delete, gives focus back to the button and passes axe", async () => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  const onUndo = vi.fn();
  const { container } = render(<HoldDeleteButton label="Delete deal" holdMs={300} onUndo={onUndo} />);
  const button = screen.getByRole("button", { name: "Delete deal" });
  fireEvent.pointerDown(button, { button: 0 });
  act(() => void vi.advanceTimersByTime(600));
  fireEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(onUndo).toHaveBeenCalledTimes(1);
  expect(button).toHaveFocus();
  vi.useRealTimers();
  await expectNoAxeViolations(container);
});
