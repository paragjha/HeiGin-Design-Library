import { DottedChart, Tab, Tabs, TabsList, TabsPanel, type DottedChartVariant } from "@heigin/ui";

const views: DottedChartVariant[] = ["area", "line", "bar", "pie", "radar"];
const series = [68, 55, 64, 74, 67, 60, 75, 72, 61, 62, 63, 56, 50, 55, 52, 43, 50, 61, 68, 57, 63,
  62, 59, 51, 63, 57, 60, 61, 72, 67, 60, 61, 65, 66, 63, 77, 90, 98, 88, 92, 84, 89, 93];
const timeline = series.map((value, i) => ({
  value, label: new Date(Date.UTC(2026, 0, 1 + i * 8)).toLocaleDateString("en-US", {
    month: "short", day: "numeric", timeZone: "UTC",
  }),
}));
const channels = ["Email", "Chat", "Calls", "Web", "Social"].map((label, i) => ({
  label, value: [86, 51, 72, 92, 63][i]!,
}));

export default function Activity() {
  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <Tabs defaultValue="area">
        <TabsList aria-label="Chart view" style={{ flexWrap: "wrap", height: "auto" }}>
          {views.map((view) => <Tab key={view} value={view} style={{ textTransform: "capitalize" }}>{view}</Tab>)}
        </TabsList>
        {views.map((view) => {
          const byChannel = view === "radar" || view === "pie" || view === "bar";
          return (
            <TabsPanel value={view} key={view}>
              <div style={{
                padding: "5%", borderRadius: 12,
                background: "radial-gradient(ellipse at 40% 0, var(--hg-color-sky), transparent 60%), linear-gradient(125deg, var(--hg-color-iris), var(--hg-color-night) 62%, var(--hg-color-iris))",
              }}>
                <DottedChart label={byChannel ? "Replies by channel" : "Replies over time"}
                  data={byChannel ? channels : timeline} variant={view} formatValue={(n) => n + " replies"} />
              </div>
            </TabsPanel>
          );
        })}
      </Tabs>
    </div>
  );
}
