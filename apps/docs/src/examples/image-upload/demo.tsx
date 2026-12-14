import { useEffect, useState } from "react";
import { ImageUpload, type ImageUploadProps } from "@heigin/ui";

// Local demonstration only. Replace with a transport that reports bytes sent / total bytes.
const simulate: ImageUploadProps["upload"] = (_, { signal, onProgress }) =>
  new Promise((resolve, reject) => {
    let tick = 0;
    const timer = window.setInterval(() => {
      onProgress(++tick / 120);
      if (tick === 120) {
        window.clearInterval(timer);
        resolve();
      }
    }, 45);
    signal.addEventListener("abort", () => {
      window.clearInterval(timer);
      reject(signal.reason);
    }, { once: true });
  });

export default function LocalPreview() {
  const [sample, setSample] = useState<File>();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/changelog-art/studio.webp", { signal: controller.signal })
      .then((response) => response.ok ? response.blob() : null)
      .then((photo) => {
        if (photo) setSample(new File([photo], "studio-shoot-04.webp", { type: "image/webp" }));
      })
      .catch(() => { /* The local chooser still works without the optional sample. */ });
    return () => controller.abort();
  }, []);
  return (
    <div style={{ width: "100%", minWidth: 0, minHeight: "clamp(460px, 60vw, 720px)", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", placeItems: "center",
      padding: "40px 4% 64px", boxSizing: "border-box", borderRadius: 12,
      background: "radial-gradient(ellipse at 50% 36%, #fcfbfa, #f1efeb 75%)",
      "--hg-color-bg": "#f8f7f3", "--hg-color-surface": "#fff", "--hg-color-ink": "#201f1c",
      "--hg-color-border": "#e7e4df", "--hg-color-border-strong": "#ccc9c2", "--hg-color-muted": "#716f6a",
      "--hg-color-success-ink": "#276b42", "--hg-color-surface-hover": "#f1efeb",
    } as React.CSSProperties}>
      <ImageUpload upload={simulate} sample={sample} />
    </div>
  );
}
