import { useState } from "react";
import { Dictation, Field, Textarea } from "@heigin/ui";

/** Each finished phrase is added to the note. Nothing leaves the browser in this demo. */
export default function DictationNotes() {
  const [note, setNote] = useState("");
  return (
    <div style={{ width: "100%", maxWidth: 560, display: "grid", gap: 16 }}>
      <Dictation onTranscript={(phrase) => setNote((n) => (n ? `${n} ${phrase}` : phrase))} />
      <Field label="Call note" description="Edit it like any text once it's in.">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Your dictated note appears here." />
      </Field>
    </div>
  );
}
