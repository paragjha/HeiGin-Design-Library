import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { Dictation } from "./dictation";

type Result = { isFinal: boolean; 0: { transcript: string } };

/** A stand-in for the browser's speech recognition that the test drives by hand. */
class FakeRecognition {
  static last: FakeRecognition | null = null;
  continuous = false;
  interimResults = false;
  lang = "";
  onresult: ((e: { resultIndex: number; results: Result[] }) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  started = 0;
  stopped = false;
  constructor() {
    FakeRecognition.last = this;
  }
  start() {
    this.started++;
  }
  stop() {
    this.stopped = true;
  }
  say(results: Result[]) {
    act(() => this.onresult?.({ resultIndex: 0, results }));
  }
}

function installBrowser({ allowMic = true } = {}) {
  const track = { stop: vi.fn() };
  const getUserMedia = vi.fn(() =>
    allowMic ? Promise.resolve({ getTracks: () => [track] }) : Promise.reject(Object.assign(new Error("no"), { name: "NotAllowedError" })),
  );
  Object.defineProperty(window, "webkitSpeechRecognition", { value: FakeRecognition, configurable: true });
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia }, configurable: true });
  return { track, getUserMedia };
}

afterEach(() => {
  delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  delete (navigator as unknown as Record<string, unknown>).mediaDevices;
  FakeRecognition.last = null;
});

describe("Dictation", () => {
  it("says so, and disables the button, when the browser can't dictate", async () => {
    const { container } = render(<Dictation />);
    expect(screen.getByRole("button", { name: "Start dictation" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Dictation isn't available in this browser");
    await expectNoAxeViolations(container);
  });

  it("listens after a press, shows the words and hands over each finished phrase", async () => {
    const user = userEvent.setup();
    const { track, getUserMedia } = installBrowser();
    const onTranscript = vi.fn();
    const onListeningChange = vi.fn();
    render(<Dictation lang="en-IN" onTranscript={onTranscript} onListeningChange={onListeningChange} />);

    await user.click(screen.getByRole("button", { name: "Start dictation" }));
    expect(getUserMedia).toHaveBeenCalledWith({ audio: true });
    const rec = FakeRecognition.last!;
    expect(rec.lang).toBe("en-IN");
    expect(rec.continuous && rec.interimResults).toBe(true);
    expect(screen.getByRole("button", { name: "Stop dictation" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Listening");
    expect(onListeningChange).toHaveBeenLastCalledWith(true);

    rec.say([{ isFinal: false, 0: { transcript: "call asha" } }]);
    expect(screen.getByText("call asha")).toBeInTheDocument();
    expect(onTranscript).not.toHaveBeenCalled();

    rec.say([{ isFinal: true, 0: { transcript: "Call Asha about the renewal " } }]);
    expect(onTranscript).toHaveBeenCalledWith("Call Asha about the renewal");
    expect(screen.getByText("Call Asha about the renewal")).toBeInTheDocument();

    // a pause ends the browser's session; it picks up again until the button is pressed
    act(() => rec.onend?.());
    expect(rec.started).toBe(2);

    await user.click(screen.getByRole("button", { name: "Stop dictation" }));
    expect(rec.stopped).toBe(true);
    expect(track.stop).toHaveBeenCalled();
    expect(onListeningChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Start dictation" })).toHaveAttribute("aria-pressed", "false");
  });

  it("explains a blocked microphone", async () => {
    const user = userEvent.setup();
    installBrowser({ allowMic: false });
    render(<Dictation />);
    await user.click(screen.getByRole("button", { name: "Start dictation" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Microphone access is blocked");
    expect(FakeRecognition.last).toBeNull();
  });
});
