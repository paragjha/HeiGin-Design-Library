import { useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { BorderBeam, Card, CardHeader, type BorderBeamState } from "@heigin/ui";

/** Works around dark capsules, compact toolbars and standard HeiGin cards in both dither and smooth variants. */
export default function BorderBeamSurfaces() {
  const [pillState, setPillState] = useState<BorderBeamState>("active");

  return (
    <div style={{ width: "100%", display: "grid", gap: 20 }}>
      <div
        style={{
          background: "#050507",
          borderRadius: 16,
          padding: "28px 24px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
        }}
      >
        <BorderBeam inline mood="neutral" radius={18} theme="dark">
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 14px",
              borderRadius: 18,
              background: "#161618",
              border: "1px solid rgb(255 255 255 / 0.08)",
              color: "#e4e4e7",
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 9999,
                background: "#232326",
                display: "grid",
                placeItems: "center",
              }}
              aria-hidden="true"
            >
              <Plus size={14} />
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 12px",
                borderRadius: 9999,
                background: "#232326",
                fontSize: 13,
              }}
            >
              Auto <ChevronDown size={13} aria-hidden="true" />
            </span>
          </div>
        </BorderBeam>

        <BorderBeam inline mood="excited" state={pillState} radius={9999} theme="dark">
          <button
            type="button"
            onClick={() => setPillState((s) => (s === "completed" ? "active" : "completed"))}
            style={{
              height: 46,
              padding: "0 28px",
              borderRadius: 9999,
              border: "1px solid rgb(255 255 255 / 0.08)",
              background: "#161618",
              color: "#f4f4f5",
              font: "inherit",
              fontSize: 15,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {pillState === "completed" ? "Completed" : "Generating…"}
          </button>
        </BorderBeam>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <BorderBeam variant="dither" mood="focused" beamCount={2}>
          <Card>
            <CardHeader title="Dither variant" description="Pixel-matrix edge adapts to card luminance." />
            <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)" }}>
              Matches the card&apos;s computed border radius automatically.
            </p>
          </Card>
        </BorderBeam>

        <BorderBeam variant="smooth" mood="calm" beamCount={2}>
          <Card>
            <CardHeader title="Smooth variant" description="Continuous luminous arc around the perimeter." />
            <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)" }}>
              Shares the same mood palettes, speed and completion fade.
            </p>
          </Card>
        </BorderBeam>
      </div>
    </div>
  );
}
