import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { DottedChart, IconButton, Tab, Tabs, TabsList, TabsPanel, type DottedChartVariant } from "@heigin/ui";

const views: DottedChartVariant[] = ["area", "line", "bar", "pie", "radar"];
const series = [78, 70, 75, 81, 76, 73, 81, 79, 73, 74, 74, 68, 67, 70, 67, 62, 65, 71, 77, 72, 75,
  74, 71, 67, 73, 70, 72, 73, 78, 76, 71, 71, 74, 75, 73, 81, 90, 96, 90, 92, 87, 90, 93];
const timeline = series.map((value, i) => ({
  value, label: new Date(Date.UTC(2026, 0, 1 + Math.round(i * 329 / 42))).toLocaleDateString("en-US", {
    month: "short", day: "numeric", timeZone: "UTC",
  }),
}));
const months = "Jan Feb Mar Apr May Jun Jul Aug".split(" ").map((label, i) => ({
  label, value: [40, 70, 22, 32, 54, 18, 28, 9][i]!,
}));
const channels = ["Email", "Chat", "Calls", "Web", "Social", "Events"].map((label, i) => ({
  label, value: [45, 63, 80, 91, 36, 70][i]!, previous: [39, 44, 61, 72, 80, 65][i]!,
}));
const share = channels.slice(0, 5).map(({ label }, i) => ({ label, value: [27, 28, 21, 15, 9][i]! }));

export default function Activity() {
  const [replay, setReplay] = useState(0);
  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <Tabs defaultValue="area">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <TabsList aria-label="Chart view" style={{ flexWrap: "wrap", height: "auto" }}>
            {views.map((view) => <Tab key={view} value={view} style={{ textTransform: "capitalize" }}>{view}</Tab>)}
          </TabsList>
          <IconButton label="Replay chart animation" icon={<RotateCcw />} onClick={() => setReplay(replay + 1)} />
        </div>
        {views.map((view) => {
          const byChannel = view === "radar" || view === "pie";
          const data = view === "bar" ? months : view === "radar" ? channels : view === "pie" ? share : timeline;
          return (
            <TabsPanel value={view} key={view}>
              <div style={{
                padding: "5%", borderRadius: 12,
                background: "radial-gradient(ellipse at 51% 0%, #bbeaa7, #39afa5 18%, transparent 49%), radial-gradient(ellipse at 75% 110%, #68c2a0, transparent 34%), radial-gradient(ellipse at 0 25%,#047cba,transparent 37%),linear-gradient(145deg,#3840d0,#1b073b 55%,#4326bc)",
              }}>
                <DottedChart key={replay} label={byChannel ? "Replies by channel" : "Replies over time"}
                  data={data} variant={view} formatValue={(n) => n + (view === "pie" ? "%" : " replies")} />
              </div>
            </TabsPanel>
          );
        })}
      </Tabs>
    </div>
  );
}
