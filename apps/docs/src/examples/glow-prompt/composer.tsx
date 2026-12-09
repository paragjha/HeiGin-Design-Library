import { useEffect, useState } from "react";
import { ChevronDown, Copy, Image, Link, Paperclip, Pencil } from "lucide-react";
import { GlowPrompt, GlowPromptChip } from "@heigin/ui";

/** The agent "works" for a few seconds after each prompt, then it's ready again. */
export default function GlowPromptComposer() {
  const [working, setWorking] = useState(false);
  const [last, setLast] = useState("");

  useEffect(() => {
    if (!working) return;
    const id = window.setTimeout(() => setWorking(false), 4500);
    return () => window.clearTimeout(id);
  }, [working]);

  return (
    <div style={{ width: "100%", maxWidth: 620, display: "grid", gap: 14 }}>
      <GlowPrompt
        placeholder="Describe a pipeline, a follow-up or a whole workflow…"
        working={working}
        onSubmit={(text) => {
          setLast(text);
          setWorking(true);
        }}
        onStop={() => setWorking(false)}
        leading={<GlowPromptChip icon={<Paperclip />}>Files</GlowPromptChip>}
        trailing={
          <>
            <GlowPromptChip icon={<Copy />}>
              3 drafts <ChevronDown size={13} aria-hidden="true" />
            </GlowPromptChip>
            <GlowPromptChip>
              HeiGin Agent <span style={{ color: "#8b8b94" }}>Max</span> <ChevronDown size={13} aria-hidden="true" />
            </GlowPromptChip>
          </>
        }
        hint="Start from a screenshot, a link or a sketch for a closer match"
        hintActions={
          <>
            <GlowPromptChip icon={<Image />} aria-label="Add a screenshot" />
            <GlowPromptChip icon={<Link />} aria-label="Add a link" />
            <GlowPromptChip icon={<Pencil />} aria-label="Draw a sketch" />
          </>
        }
      />
      <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)", minHeight: 20 }}>
        {last ? (working ? `Working on: "${last}"` : `Done: "${last}"`) : "Press Enter to send. Shift+Enter adds a line."}
      </p>
    </div>
  );
}
