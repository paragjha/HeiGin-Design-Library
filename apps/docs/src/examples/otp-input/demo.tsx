import * as React from "react";
import { OtpInput, type OtpStatus } from "@heigin/ui";

/** 246810 is the right code here. Anything else shows the error, then clears. */
export default function OtpInputDemo() {
  const [value, setValue] = React.useState("");
  const [status, setStatus] = React.useState<OtpStatus>("idle");

  function check(code: string) {
    setStatus("verifying");
    setTimeout(() => {
      if (code !== "246810") return setStatus("error");
      setStatus("success");
      // Hold the ticks, then sweep them back into dashes.
      setTimeout(() => {
        setStatus("idle");
        setValue("");
      }, 1800);
    }, 1400);
  }

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 16, padding: "48px 0" }}>
      <OtpInput
        value={value}
        status={status}
        onChange={(v) => {
          setValue(v);
          if (status === "error") setStatus("idle");
        }}
        onComplete={check}
      />
      <span style={{ fontSize: 13, color: "var(--hg-color-muted)" }}>Try 246810, or any other six digits.</span>
    </div>
  );
}
