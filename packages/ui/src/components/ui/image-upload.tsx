"use client";

import * as React from "react";
import { Check, Upload, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "./button";
import { Card } from "./card";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import styles from "./image-upload.module.css";

export interface ImageUploadProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Report fractions from 0 to 1. Resolve on success, reject on failure and honour the abort signal. */
  upload: (file: File, options: { signal: AbortSignal; onProgress: (fraction: number) => void }) => Promise<void>;
  /** Optional example image offered alongside the file chooser. */
  sample?: File;
  /** Maximum file size in bytes. Defaults to 25 MB. */
  maxBytes?: number;
  /** Called when the user clears the current image. */
  onRemove?: (file: File) => void;
}

const formats = ["image/jpeg", "image/png", "image/webp"];
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bytes(n: number) {
  if (n < 1000) return Math.round(n) + " B";
  if (n < 1e6) return Math.round(n / 1000) + " KB";
  return +(n / 1e6).toFixed(1) + " MB";
}

// Sample the centre crop once. Each pass replaces rows of the previous, coarser pass.
function dither(image: HTMLImageElement, columns: number, mono: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = columns;
  canvas.height = columns * 5 / 8;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.drawImage(image, (columns - w) / 2, (canvas.height - h) / 2, w, h);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const x = i / 4 % columns;
    const y = Math.floor(i / 4 / columns);
    const threshold = (bayer[y % 4 * 4 + x % 4]! + .5) / 16;
    const data = pixels.data;
    const luminance = (data[i]! * .3 + data[i + 1]! * .59 + data[i + 2]! * .11) / 255;
    if (mono) data[i] = data[i + 1] = data[i + 2] = luminance > threshold ? 244 : 28;
    else for (let c = i; c < i + 3; c++) data[c] = Math.floor(data[c]! / 64 + threshold) * 64;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function Preview({ file, progress, onError, onSize }: {
  file: File; progress: number; onError: () => void; onSize: (size: string) => void;
}) {
  const [src, setSrc] = React.useState("");
  const medium = React.useRef<HTMLCanvasElement>(null);
  const passClip = (i: number) => "inset(" + Math.min(100, Math.max(0, (progress * 3 - i) * 100)) + "% 0 0)";
  const coarse = React.useRef<HTMLCanvasElement>(null);
  const fine = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className={styles.preview}>
      {src && <img alt="" src={src} onError={onError} onLoad={({ currentTarget }) => {
        onSize(currentTarget.naturalWidth + " × " + currentTarget.naturalHeight);
        for (const canvas of [coarse.current, medium.current, fine.current]) {
          if (!canvas) continue;
          const pass = dither(currentTarget, canvas.width, canvas !== fine.current);
          if (pass) canvas.getContext("2d")?.drawImage(pass, 0, 0);
        }
      }} />}
      <canvas ref={fine} width="200" height="125" style={{ clipPath: passClip(2) }} />
      <canvas ref={medium} width="96" height="60" style={{ clipPath: passClip(1) }} />
      <canvas ref={coarse} width="48" height="30" style={{ clipPath: passClip(0) }} />
      {progress < 1 && <span className={styles.scan} style={{ top: progress * 300 % 100 + "%" }} />}
    </div>
  );
}

/** Single-image dropzone that reveals a colour preview through progressively finer halftone passes. */
export const ImageUpload = React.forwardRef<HTMLDivElement, ImageUploadProps>(function ImageUpload(
  { upload, sample, maxBytes = 25e6, onRemove, className, ...props }, ref,
) {
  const input = React.useRef<HTMLInputElement>(null);
  const action = React.useRef<HTMLButtonElement>(null);
  const preview = React.useRef<HTMLDivElement>(null);
  const request = React.useRef<AbortController | null>(null);
  const [file, setFile] = React.useState<File>();
  const [size, setSize] = React.useState("");
  const [rate, setRate] = React.useState(0);
  const [progress, setProgress] = React.useState(0);
  const [error, setError] = React.useState("");
  const [dragging, setDragging] = React.useState(false);
  const [complete, setComplete] = React.useState(false);
  const done = complete && !error;
  const hint = React.useId();

  React.useEffect(() => () => request.current?.abort(), []);
  React.useEffect(() => {
    if (request.current) action.current?.focus({ preventScroll: true });
  }, [file]);

  function fail(message: string) {
    request.current?.abort();
    setError(message);
    setFile(undefined);
  }

  async function remove(image: File) {
    const controller = request.current;
    if (controller?.signal.aborted) return;
    controller?.abort();
    onRemove?.(image);
    const layers = preview.current?.querySelectorAll("canvas");
    if (done && layers?.length && typeof layers[0]?.animate === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const passes = Array.from(layers, (canvas, i) => canvas.animate(
        [{ clipPath: "inset(100% 0 0)" }, { clipPath: "inset(0% 0 0)" }],
        { duration: 165, delay: i * 90, fill: "forwards" },
      ));
      await Promise.allSettled(passes.map((pass) => pass.finished));
    }
    if (controller === request.current) setFile(undefined);
  }

  async function start(files: FileList | File[] | null) {
    setDragging(false);
    const image = files?.[0];
    if (!files || !image) return;
    if (files.length !== 1 || !formats.includes(image.type)) return fail("Choose one JPG, PNG or WebP image.");
    if (!image.size || image.size > maxBytes) return fail("Choose a non-empty image up to " + bytes(maxBytes) + ".");
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    setError("");
    setComplete(false);
    setProgress(0);
    setRate(0);
    setSize("");
    const started = performance.now();
    setFile(image);
    try {
      await upload(image, {
        signal,
        onProgress: (fraction) => {
          if (signal.aborted || !Number.isFinite(fraction)) return;
          const value = Math.max(0, Math.min(1, fraction));
          setProgress(value);
          const elapsed = (performance.now() - started) / 1000;
          if (elapsed > .25) setRate(Math.round(image.size * value / elapsed));
        },
      });
      if (!signal.aborted) setComplete(true);
    } catch {
      if (!signal.aborted) fail("Upload failed. Choose an image to try again.");
    }
  }

  return (
    <Card ref={ref} padding="none" className={cn(styles.upload, className)} {...props}>
      <Input type="file" ref={input} hidden aria-label="Choose image" accept={formats.join(",")}
        onChange={(e) => { void start(e.target.files); e.target.value = ""; }} />
      {!file ? (
        <div className={styles.zone} data-dragging={dragging}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
            const rect = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--x", e.clientX - rect.left + "px");
            e.currentTarget.style.setProperty("--y", e.clientY - rect.top + "px");
          }}
          onDragLeave={(e) => { if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
          onDrop={(e) => { e.preventDefault(); void start(e.dataTransfer.files); }}>
          <div className={styles.prompt}>
            <IconButton ref={action} label="Choose an image" aria-describedby={hint} icon={<Upload />} variant="secondary"
              size="lg" onClick={() => input.current?.click()} />
            <strong>{dragging ? "Drop to upload" : "Drop an image to upload"}</strong>
            <span id={hint}>or <Button variant="link" onClick={() => input.current?.click()}>browse</Button>
              {" · JPG, PNG or WebP, up to " + bytes(maxBytes)}</span>
            {sample && <Button className={styles.sample} variant="secondary" size="sm" onClick={() => void start([sample])}>Try sample image</Button>}
          </div>
        </div>
      ) : (
        <>
          <div ref={preview}>
            <Preview file={file} onSize={setSize} progress={done ? 1 : progress} onError={() => fail("This image could not be decoded.")} />
          </div>
          <div className={styles.details} data-done={done}>
            <strong>{file.name}</strong>
            {!done && rate > 0 && <span className={styles.rate}>
              {bytes(rate)}/s · {Math.ceil((1 - progress) * file.size / rate)}s left
            </span>}
            <IconButton className={styles.remove} ref={action} size="sm" label={done ? "Remove image" : "Cancel upload"} icon={<X />}
              onClick={() => void remove(file)} />
          </div>
          <div className={styles.status} role={done ? "status" : undefined}>
            {done ? <><Check size={14} /> Uploaded · {bytes(file.size)}{size && " · " + size}</> : bytes(file.size * progress) + " of " + bytes(file.size)}
          </div>
          <div className={styles.bar} role="progressbar" aria-label="Image upload" aria-valuenow={done ? 100 : Math.round(progress * 100)}>
            <div style={{ width: (done ? 100 : progress * 100) + "%" }} />
          </div>
        </>
      )}
      {error && <div role="alert" className={styles.error}>{error}</div>}
    </Card>
  );
});
