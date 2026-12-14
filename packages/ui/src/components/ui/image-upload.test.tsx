import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { ImageUpload } from "./image-upload";

const file = new File(["data"], "hill.png", { type: "image/png" });

describe("ImageUpload", () => {
  it("reports progress and aborts on cancellation without applying a stale result", async () => {
    const user = userEvent.setup();
    let signal: AbortSignal;
    let finish!: () => void;
    const { container } = render(<ImageUpload upload={(_, options) => {
      signal = options.signal;
      options.onProgress(.35);
      return new Promise((resolve) => { finish = resolve; });
    }} />);
    await expectNoAxeViolations(container);
    await user.upload(screen.getByLabelText("Choose image"), file);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "35");
    await user.click(screen.getByRole("button", { name: "Cancel upload" }));
    expect(signal!.aborted).toBe(true);
    await act(async () => finish());
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("validates dropped files, announces success, then removes the image", async () => {
    const upload = vi.fn().mockResolvedValue(undefined);
    const { container } = render(<ImageUpload upload={upload} maxBytes={5} />);
    const drop = (image: File) => fireEvent.drop(screen.getByText("Drop an image to upload"), { dataTransfer: { files: [image] } });
    drop(new File(["x"], "test.txt", { type: "text/plain" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose one");
    drop(new File(["too big"], "img.png", { type: "image/png" }));
    expect(upload).not.toHaveBeenCalled();
    drop(file);
    expect(await screen.findByText(/Uploaded/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByRole("button", { name: "Remove image" }));
    expect(screen.getByText("browse")).toBeInTheDocument();
  });

  it("offers another choice after a failed transfer", async () => {
    render(<ImageUpload upload={vi.fn().mockRejectedValue(new Error())} />);
    await userEvent.upload(screen.getByLabelText("Choose image"), file);
    expect(await screen.findByRole("alert")).toHaveTextContent("Upload failed");
  });
});
