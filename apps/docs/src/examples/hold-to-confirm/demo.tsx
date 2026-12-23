import * as React from "react";
import { Trash2 } from "lucide-react";
import { Avatar, Card, HoldToConfirm } from "@heigin/ui";

// HeiGin's tokens are light only, so a dark surface sets its own.
const dark = {
  "--hg-color-surface": "#141416",
  "--hg-color-border": "#26262a",
  "--hg-color-ink": "#fafafa",
  "--hg-color-muted": "#a1a1a8",
  color: "var(--hg-color-ink)",
} as React.CSSProperties;

export default function HoldToConfirmDemo() {
  return (
    <div style={{ ...dark, display: "grid", placeItems: "center", width: "100%", padding: "56px 16px", borderRadius: 12, background: "#0e0e0f" }}>
      <Card padding="lg" style={{ display: "grid", gap: 18, width: "100%", maxWidth: 400, borderRadius: 20 }}>
        <div style={{ display: "flex", gap: 14 }}>
          <span style={{ display: "grid", flex: "none", placeItems: "center", width: 40, height: 40, borderRadius: 11, background: "#34151a", color: "#f87171" }}>
            <Trash2 size={18} aria-hidden="true" />
          </span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Delete workspace</div>
            <div style={{ marginTop: 4, fontSize: 13, lineHeight: 1.5, color: "var(--hg-color-muted)" }}>
              This removes Northwind, its 214 conversations and 3 inboxes. It can’t be undone.
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 8, border: "1px solid var(--hg-color-border)", borderRadius: 12, fontSize: 13 }}>
          <Avatar name="North Wind" shape="square" size="sm" decorative />
          <span style={{ flex: 1, fontFamily: "var(--hg-font-family-mono)" }}>northwind</span>
          <span style={{ color: "var(--hg-color-muted)", fontSize: 12 }}>214 conversations · 3 inboxes</span>
        </div>
        {/* resetMs is only here so you can try it again. */}
        <HoldToConfirm label="Hold to delete workspace" doneLabel="Workspace deleted" resetMs={2200} />
      </Card>
    </div>
  );
}
