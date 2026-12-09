import { useState } from "react";
import { Plus } from "lucide-react";
import { BorderBeam, Button, type BorderBeamMood, type BorderBeamMoodReading, type BorderBeamState } from "@heigin/ui";

const MOODS: Array<{ id: "auto" | BorderBeamMood; label: string }> = [
  { id: "auto", label: "Auto (pointer)" },
  { id: "neutral", label: "Neutral" },
  { id: "calm", label: "Calm" },
  { id: "focused", label: "Focused" },
  { id: "excited", label: "Excited" },
  { id: "frustrated", label: "Frustrated" },
];

const STATIC_SCORES: Record<BorderBeamMood, number> = {
  neutral: 0.06,
  calm: 0.14,
  focused: 0.42,
  excited: 0.68,
  frustrated: 0.9,
};

const INDICATOR_COLOR: Record<BorderBeamMood, string | null> = {
  neutral: null,
  calm: "#0ea5e9",
  focused: "#2563eb",
  excited: "#f59e0b",
  frustrated: "#dc2626",
};

/** Move or shake your pointer (or click rapidly) to shift mood from neutral to frustrated in real time. */
export default function BorderBeamAdaptive() {
  const [mode, setMode] = useState<"auto" | BorderBeamMood>("auto");
  const [reading, setReading] = useState<BorderBeamMoodReading>({ mood: "neutral", intensity: 0.05 });
  const [state, setState] = useState<BorderBeamState>("active");

  const activeMood: BorderBeamMood = mode === "auto" ? reading.mood : mode;
  const activeScore = mode === "auto" ? reading.intensity : STATIC_SCORES[mode];
  const swatch = INDICATOR_COLOR[activeMood];

  return (
    <div style={{ width: "100%", display: "grid", gap: 16 }}>
      <div
        style={{
          background: "#050507",
          borderRadius: 16,
          padding: "40px 24px 32px",
          display: "grid",
          justifyItems: "center",
          gap: 20,
        }}
      >
        <BorderBeam
          adaptive={mode === "auto"}
          mood={mode === "auto" ? undefined : mode}
          intensity={mode === "auto" ? undefined : activeScore}
          state={state}
          radius={22}
          theme="dark"
          onMoodChange={setReading}
          style={{ width: "100%", maxWidth: 460 }}
        >
          <div
            style={{
              background: "#161618",
              border: "1px solid rgb(255 255 255 / 0.08)",
              borderRadius: 22,
              padding: "18px 20px 16px",
              display: "grid",
              gap: 12,
              color: "#e4e4e7",
            }}
          >
            <span style={{ fontSize: 13, color: "#8b8b94", fontWeight: 500 }}>Prompt</span>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, color: "#d4d4d8" }}>
              Generate a video of Porsche car racing in 1980
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
              <button
                type="button"
                aria-label="Add attachment"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9999,
                  border: "1px solid rgb(255 255 255 / 0.08)",
                  background: "#232326",
                  color: "#d4d4d8",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <Plus size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setState((s) => (s === "completed" ? "active" : "completed"))}
                style={{
                  height: 34,
                  padding: "0 16px",
                  borderRadius: 9999,
                  border: "1px solid rgb(255 255 255 / 0.08)",
                  background: "#232326",
                  color: "#e4e4e7",
                  font: "inherit",
                  fontSize: 13.5,
                  cursor: "pointer",
                }}
              >
                {state === "completed" ? "Completed" : "Generating…"}
              </button>
            </div>
          </div>
        </BorderBeam>

        <div
          role="status"
          aria-live="off"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "4px 10px",
            background: "#fafafa",
            color: "#09090b",
            fontFamily: "var(--hg-font-family-mono)",
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.06em",
            borderRadius: 2,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              display: "inline-block",
              background: swatch ?? "transparent",
              border: swatch ? `1.5px solid ${swatch}` : "1.5px solid #18181b",
            }}
          />
          {activeMood.toUpperCase()}-{activeScore.toFixed(2)}
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div role="group" aria-label="Mood mode" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {MOODS.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={mode === item.id ? "primary" : "secondary"}
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setState((s) => (s === "completed" ? "active" : "completed"))}
        >
          {state === "completed" ? "Restart beam" : "Complete & disperse"}
        </Button>
      </div>
    </div>
  );
}
