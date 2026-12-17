import * as React from "react";
import { Button, DistortionWave } from "@heigin/ui";
import { Check } from "lucide-react";

const card: React.CSSProperties = {
  width: 300,
  padding: 20,
  borderRadius: 18,
  background: "#141417",
  color: "#f5f5f5",
  boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.06)",
};
const muted: React.CSSProperties = { fontSize: 13, color: "rgb(255 255 255 / 0.5)" };

function Done({ title, detail, onBack }: { title: string; detail: string; onBack: () => void }) {
  return (
    <div style={{ ...card, display: "grid", justifyItems: "center", gap: 10, textAlign: "center", minHeight: 196, alignContent: "center" }}>
      <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 99, background: "rgb(34 197 94 / 0.16)", color: "#4ade80" }}>
        <Check size={20} strokeWidth={2.5} aria-hidden />
      </span>
      <strong style={{ fontSize: 17 }}>{title}</strong>
      <span style={muted}>{detail}</span>
      <Button size="sm" variant="ghost" onClick={onBack} style={{ color: "#f5f5f5" }}>
        Start over
      </Button>
    </div>
  );
}

export default function DistortionWaveDemo() {
  const [sent, setSent] = React.useState(false);
  const [topped, setTopped] = React.useState(false);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center", padding: "40px 16px", borderRadius: 12, background: "#0b0b0d" }}>
      <DistortionWave
        revealed={sent}
        style={{ borderRadius: 18 }}
        revealedContent={<Done title="Sent" detail="$1,250.00 is on its way to Maya." onBack={() => setSent(false)} />}
      >
        <div style={{ ...card, display: "grid", gap: 14, minHeight: 196 }}>
          <span style={muted}>Sending to Maya Okafor</span>
          <strong style={{ fontSize: 34, letterSpacing: "-0.02em" }}>$1,250.00</strong>
          <span style={muted}>Arrives in about a minute · no fee</span>
          <Button onClick={() => setSent(true)} style={{ background: "#f5f5f5", color: "#141417" }}>
            Confirm
          </Button>
        </div>
      </DistortionWave>

      <DistortionWave
        revealed={topped}
        type="center"
        palette="ocean"
        style={{ borderRadius: 18 }}
        revealedContent={<Done title="Credits added" detail="2,000 credits are ready to use." onBack={() => setTopped(false)} />}
      >
        <div style={{ ...card, display: "grid", gap: 14, minHeight: 196 }}>
          <span style={muted}>Add credits</span>
          <strong style={{ fontSize: 34, letterSpacing: "-0.02em" }}>$20</strong>
          <span style={muted}>2,000 credits · billed to the card ending 4242</span>
          <Button onClick={() => setTopped(true)} style={{ background: "#f5f5f5", color: "#141417" }}>
            Buy credits
          </Button>
        </div>
      </DistortionWave>
    </div>
  );
}
