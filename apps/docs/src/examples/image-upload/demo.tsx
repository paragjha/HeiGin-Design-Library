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
    fetch("/changelog-art/coupe.webp", { signal: controller.signal })
      .then((response) => response.ok ? response.blob() : null)
      .then((photo) => {
        if (photo) setSample(new File([photo], "coupe.webp", { type: "image/webp" }));
      })
      .catch(() => { /* The local chooser still works without the optional sample. */ });
    return () => controller.abort();
  }, []);
  return (
    <div style={{ width: "100%", display: "grid", justifyItems: "center", gap: 18 }}>
      <ImageUpload upload={simulate} sample={sample} />
    </div>
  );
}
