import * as React from "react";
import { AsciiScene, Button, Card } from "@heigin/ui";

const FILE = "spring-leads.csv";
// Demo only: rows saved by each batch. Pass your own import's count instead.
const BATCHES = [180, 320, 90, 410, 60, 240, 350, 130, 400, 300];
const SLOW = 5; // one batch takes a while, so the frost has to wait
const count = (batches: number[]) => batches.reduce((sum, rows) => sum + rows, 0);
const TOTAL = count(BATCHES);

export default function ImportProgress() {
  const [saved, setSaved] = React.useState<number>(); // batches saved so far; undefined until the import starts
  const running = saved !== undefined && saved < BATCHES.length;
  const rows = count(BATCHES.slice(0, saved ?? 0));

  React.useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setSaved(saved + 1), saved === SLOW ? 2600 : 800);
    return () => window.clearTimeout(timer);
  }, [running, saved]);

  const added = `${rows.toLocaleString("en-US")} of ${TOTAL.toLocaleString("en-US")} contacts`;
  return (
    <Card padding="none" style={{ width: "100%", maxWidth: 460, margin: "0 auto", overflow: "hidden" }}>
      <div style={{ height: 320 }}>
        <AsciiScene scene="tree" progress={rows / TOTAL} aria-label={`Import of ${FILE}`} aria-valuetext={added} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, padding: 16 }}>
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <p role="status" style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>
            {running ? "Importing contacts" : saved ? "Import complete" : "Import contacts"}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--hg-color-muted)", fontVariantNumeric: "tabular-nums" }}>
            {running ? `${added} added` : saved ? `${TOTAL.toLocaleString("en-US")} contacts added from ${FILE}` : `${TOTAL.toLocaleString("en-US")} contacts in ${FILE}`}
          </p>
        </div>
        <Button variant={running ? "secondary" : "primary"} onClick={() => setSaved(running ? undefined : 0)}>
          {running ? "Cancel" : saved ? "Import again" : "Start import"}
        </Button>
      </div>
    </Card>
  );
}
