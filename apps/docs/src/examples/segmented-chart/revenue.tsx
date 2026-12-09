import { useState } from "react";
import {
  SegmentedChart,
  type SegmentedChartPoint,
  type SegmentedChartSelection,
  type SegmentedChartSeries,
} from "@heigin/ui";

const SERIES: SegmentedChartSeries[] = [
  { id: "revenue", label: "revenue", color: "#8b7cf6" },
  { id: "costs", label: "costs", color: "#eab308" },
];

const DATA: SegmentedChartPoint[] = [
  { shortLabel: "Jan 10", label: "Wed, Jan 10", values: { revenue: 4950, costs: 5150 } },
  { shortLabel: "Jan 12", label: "Fri, Jan 12", values: { revenue: 6480, costs: 4820 } },
  { shortLabel: "Jan 14", label: "Sun, Jan 14", values: { revenue: 7940, costs: 4380 }, event: "Launch campaign" },
  { shortLabel: "Jan 16", label: "Tue, Jan 16", values: { revenue: 8820, costs: 3920 } },
  { shortLabel: "Jan 18", label: "Thu, Jan 18", values: { revenue: 8510, costs: 3610 } },
  { shortLabel: "Jan 19", label: "Fri, Jan 19", values: { revenue: 7420, costs: 3480 } },
  { shortLabel: "Jan 21", label: "Sun, Jan 21", values: { revenue: 6040, costs: 3740 } },
  { shortLabel: "Jan 23", label: "Tue, Jan 23", values: { revenue: 4910, costs: 4680 } },
  { shortLabel: "Jan 25", label: "Thu, Jan 25", values: { revenue: 4279, costs: 5890 }, event: "Pricing change" },
  { shortLabel: "Jan 27", label: "Sat, Jan 27", values: { revenue: 4120, costs: 6410 } },
  { shortLabel: "Jan 29", label: "Mon, Jan 29", values: { revenue: 4690, costs: 6040 } },
  { shortLabel: "Jan 31", label: "Wed, Jan 31", values: { revenue: 5480, costs: 5210 } },
];

/** Hover to scrub dates and milestone events, or click-drag horizontally to inspect percentage change across a segment. */
export default function SegmentedChartRevenue() {
  const [picked, setPicked] = useState<SegmentedChartSelection | null>(null);

  return (
    <div style={{ width: "100%", display: "grid", gap: 12 }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 14,
          padding: "28px 24px",
          backgroundImage: "url(/changelog-art/hills.webp)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: "rgb(6 10 10 / 0.52)",
            backdropFilter: "blur(10px)",
          }}
        />
        <div style={{ position: "relative", zIndex: 1, maxWidth: 680, margin: "0 auto" }}>
          <SegmentedChart
            data={DATA}
            series={SERIES}
            onSelectionChange={setPicked}
            actions={
              <>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    height: 28,
                    padding: "0 10px",
                    borderRadius: "var(--hg-radius-md)",
                    border: "1px solid #26262c",
                    background: "#17171c",
                    color: "#d4d4d8",
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                >
                  Docs
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    height: 28,
                    padding: "0 12px",
                    borderRadius: "var(--hg-radius-md)",
                    background: "#fafafa",
                    color: "#09090b",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Open in Studio
                </span>
              </>
            }
          />
        </div>
      </div>

      <p style={{ margin: 0, fontSize: 12.5, color: "var(--hg-color-muted)", minHeight: 18 }}>
        {picked
          ? `Selected ${picked.startLabel} → ${picked.endLabel}: revenue ${picked.deltaPercent > 0 ? "+" : ""}${picked.deltaPercent.toFixed(1)}%`
          : "Hover to inspect points or drag horizontally across the plot to measure a range delta."}
      </p>
    </div>
  );
}
