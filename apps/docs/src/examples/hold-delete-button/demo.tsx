import { HoldDeleteButton } from "@heigin/ui";

/** The same button on a light page and on a dark one. */
export default function HoldDeleteButtonDemo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", width: "100%", overflow: "hidden", borderRadius: 12 }}>
      {(["dark", "light"] as const).map((tone) => (
        <div key={tone} style={{ display: "grid", placeItems: "center", minHeight: 240, background: tone === "dark" ? "#f5f5f5" : "#0b0b0b" }}>
          <HoldDeleteButton label="Delete pipeline" tone={tone} doneMessage="Pipeline deleted. Undo is available." />
        </div>
      ))}
    </div>
  );
}
