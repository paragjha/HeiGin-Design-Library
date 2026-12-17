import * as React from "react";
import { Avatar, DistortionWave, Spinner } from "@heigin/ui";
import { Check, CircleDollarSign, Coins, FileText, Sparkles } from "lucide-react";

const ink = "#f4f4f5";
const soft = "rgb(255 255 255 / 0.5)";
const card: React.CSSProperties = {
  boxSizing: "border-box",
  width: 280,
  padding: 18,
  borderRadius: 26,
  background: "#1d1d20",
  color: ink,
  boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.07)",
};
const panel: React.CSSProperties = { borderRadius: 16, background: "#252528", boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.05)" };
const pill: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  width: "100%",
  height: 40,
  border: 0,
  borderRadius: 999,
  background: "#ededee",
  color: "#141416",
  font: "500 14px/1 inherit",
  cursor: "pointer",
};
const badge = (
  <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 99, background: "#22c55e", color: "#fff" }}>
    <Check size={22} strokeWidth={3} aria-hidden />
  </span>
);

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <div style={{ ...panel, padding: "2px 14px" }}>
      {rows.map(([k, v], i) => (
        <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", fontSize: 13, borderTop: i ? "1px solid rgb(255 255 255 / 0.06)" : 0 }}>
          <span style={{ color: soft }}>{k}</span>
          <span>{v}</span>
        </div>
      ))}
    </div>
  );
}

function Transfer({ done, onPress }: { done: boolean; onPress: () => void }) {
  return (
    <div style={{ ...card, display: "grid", gap: 14 }}>
      <div style={{ display: "grid", justifyItems: "center", gap: 6, paddingTop: 4 }}>
        {done ? badge : <Avatar name="Maya Okafor" src="/people/maya.webp" size="lg" />}
        <span style={{ fontSize: 13, color: soft }}>
          {done ? "Sent to" : "Sending to"} <span style={{ color: ink }}>Maya Okafor</span>
        </span>
        <strong style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.02em" }}>$1,250.00</strong>
      </div>
      <Rows
        rows={[
          ["From", "Everyday ·· 4821"],
          done ? ["Arrived", "9:41 AM"] : ["Arrives", "In seconds"],
          ["Fee", "Free"],
          ["Note", "Studio rent"],
        ]}
      />
      <button type="button" style={pill} onClick={onPress}>
        {done ? "Done" : "Confirm"}
      </button>
    </div>
  );
}

const PERKS = ["Balance goes to $85.73 right away", "Use credits for document rewrites", "Credits never expire"];

function Credits({ done, busy, onPress }: { done: boolean; busy?: boolean; onPress: () => void }) {
  return (
    <div style={{ ...card, display: "grid", gap: 14 }}>
      <div style={{ display: "grid", justifyItems: "center", gap: 4 }}>
        {done ? (
          badge
        ) : (
          <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 99, background: "#2b2b2f", color: soft }}>
            <Coins size={18} aria-hidden />
          </span>
        )}
        <strong style={{ marginTop: 6, fontSize: 22, fontWeight: 500, letterSpacing: "-0.01em" }}>{done ? "Credits added" : "Add credits"}</strong>
        <span style={{ fontSize: 12, color: soft }}>Current balance: {done ? "$85.73" : "$65.73"}</span>
      </div>
      <div style={{ ...panel, display: "grid", gap: 12, padding: "13px 14px" }}>
        {PERKS.map((p) => (
          <span key={p} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12, whiteSpace: "nowrap" }}>
            <Check size={13} strokeWidth={2.5} aria-hidden /> {p}
          </span>
        ))}
      </div>
      <button type="button" style={{ ...pill, opacity: busy ? 0.75 : 1 }} onClick={onPress} disabled={busy}>
        {done ? "Done" : busy ? (
          <>
            <Spinner size="sm" /> Processing…
          </>
        ) : (
          "Buy $20 tokens"
        )}
      </button>
    </div>
  );
}

function Toast({ done, onView }: { done: boolean; onView?: () => void }) {
  return (
    <div style={{ ...card, width: 300, display: "flex", alignItems: "center", gap: 12, padding: "10px 12px 10px 10px", borderRadius: 999 }}>
      {done ? (
        <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 99, background: "#2b2b2f" }}>
          <Check size={18} strokeWidth={2.5} aria-hidden />
        </span>
      ) : (
        <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 99, background: "#2775ca", color: "#fff" }}>
          <CircleDollarSign size={26} strokeWidth={1.75} aria-hidden />
        </span>
      )}
      <span style={{ display: "grid", gap: 2, flex: 1 }}>
        <strong style={{ fontSize: 15, fontWeight: 500 }}>{done ? "Sent 11.054 USDC" : "Sending 11.054 USDC"}</strong>
        <span style={{ fontSize: 13, color: soft }}>To HTjz…sUjs</span>
      </span>
      {done ? (
        <button type="button" onClick={onView} style={{ ...pill, width: "auto", height: 32, padding: "0 14px", background: "#2e2e32", color: ink, fontSize: 13 }}>
          View
        </button>
      ) : (
        <span style={{ paddingRight: 6, color: soft }}>
          <Spinner size="sm" aria-label="Sending" />
        </span>
      )}
    </div>
  );
}

function Doc({ done, onRewrite }: { done: boolean; onRewrite?: () => void }) {
  return (
    <div style={{ ...card, display: "grid", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ display: "grid", placeItems: "center", width: 30, height: 30, borderRadius: 9, background: "#2b2b2f", color: soft }}>
          <FileText size={15} aria-hidden />
        </span>
        <span style={{ display: "grid", flex: 1 }}>
          <strong style={{ fontSize: 13, fontWeight: 500 }}>Investor update</strong>
          <span style={{ fontSize: 11.5, color: soft }}>Draft · Edited {done ? "just now" : "2 min ago"}</span>
        </span>
        {!done && (
          <button type="button" onClick={onRewrite} aria-label="Rewrite" style={{ ...pill, width: 30, height: 30, background: "#2b2b2f", color: ink }}>
            <Sparkles size={14} aria-hidden />
          </button>
        )}
      </div>
      <strong style={{ fontSize: 19, fontWeight: 500, letterSpacing: "-0.01em" }}>{done ? "A strong third quarter" : "Q3 at a glance"}</strong>
      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: "rgb(255 255 255 / 0.62)" }}>
        {done
          ? "Transfers settled faster and cost less this quarter. Volume rose 38% as settlement sped up and two new payout partners went live."
          : "Volume grew 38% this quarter, driven by faster settlement and two new payout partners. Average fees fell to $0.002 per transfer."}
      </p>
    </div>
  );
}

export default function DistortionWaveDemo() {
  const [sent, setSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [topped, setTopped] = React.useState(false);
  const [toast, setToast] = React.useState(false);
  const [toastRun, setToastRun] = React.useState(0);
  const [rewritten, setRewritten] = React.useState(false);

  // The toast lands on its own a moment after it appears, as a real transfer would.
  React.useEffect(() => {
    const id = window.setTimeout(() => setToast(true), 2200);
    return () => window.clearTimeout(id);
  }, [toastRun]);

  const buy = () => {
    if (topped) return setTopped(false);
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setTopped(true);
    }, 1400);
  };

  const radius = { borderRadius: 26 };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center", alignItems: "flex-start", padding: "40px 16px", borderRadius: 12, background: "#09090b" }}>
      <div style={{ display: "grid", gap: 18 }}>
        <DistortionWave revealed={sent} style={radius} revealedContent={<Transfer done onPress={() => setSent(false)} />}>
          <Transfer done={false} onPress={() => setSent(true)} />
        </DistortionWave>
        <DistortionWave
          revealed={toast}
          type="horizontal"
          style={{ borderRadius: 999 }}
          revealedContent={
            <Toast
              done
              onView={() => {
                setToast(false);
                setToastRun((n) => n + 1);
              }}
            />
          }
        >
          <Toast done={false} />
        </DistortionWave>
      </div>
      <div style={{ display: "grid", gap: 18 }}>
        <DistortionWave revealed={topped} palette="green" style={radius} revealedContent={<Credits done onPress={buy} />}>
          <Credits done={false} busy={busy} onPress={buy} />
        </DistortionWave>
        <DistortionWave revealed={rewritten} style={radius} revealedContent={<Doc done />} onClick={() => rewritten && setRewritten(false)}>
          <Doc done={false} onRewrite={() => setRewritten(true)} />
        </DistortionWave>
      </div>
    </div>
  );
}
