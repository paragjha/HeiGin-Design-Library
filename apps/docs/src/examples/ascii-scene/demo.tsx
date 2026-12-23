import * as React from "react";
import { AsciiScene, Tab, Tabs, TabsList, type AsciiSceneName } from "@heigin/ui";

const SCENES: { scene: AsciiSceneName; name: string; label: string; watch: string; shape?: string }[] = [
  { scene: "desk", name: "Night desk", shape: "16 / 9", label: "Someone at a glowing computer in an open field at dusk", watch: "The screen is the only lamp. Each finished line sends a ring of light through the grass, and between bursts of typing the sitter leans back to read." },
  { scene: "monitor", name: "Daylight screen", shape: "4 / 5", label: "A computer in a dark meadow, its screen showing the same meadow by day", watch: "The flowers are lit by the day on the screen. A cloud's shadow crosses the meadow in the glass, then the real flowers below it." },
  { scene: "knight", name: "Sleeping knight", shape: "16 / 9", label: "A knight asleep in a field of purple flowers", watch: "Light leaks from the armour with each breath and reaches the far flowers a moment late. Then it rests before the next." },
  { scene: "crossing", name: "Crossing", shape: "4 / 5", label: "A pedestrian signal on an empty street", watch: "One small lamp lights the street. When it changes, the new colour runs out over the wall and the stripes, and the figure hurries as its time runs out." },
  { scene: "train", name: "Evening train", shape: "4 / 3", label: "A town going by outside a train window", watch: "The window is the lamp. Near things pass fast and far ones slowly, and each pole sweeps a shadow over the seats and the table." },
  { scene: "lake", name: "Sunlit lake", shape: "16 / 9", label: "Sunlight glittering on a lake behind leaves", watch: "The light is all in the glitter. A glint that flares lights the leaves nearest to it, and a gust roughens the water before it reaches them." },
  { scene: "fireworks", name: "Fireworks", label: "Fireworks bursting over a bridge at night", watch: "The water lights up under the burst, as wide as it is and in its colours." },
  { scene: "snowfall", name: "Snowfall", label: "A street lamp in falling snow", watch: "Flakes brighten as they drift past the lamp. When it stutters, its haze goes with it." },
  { scene: "ginkgo", name: "Ginkgo", label: "A ginkgo tree losing its leaves", watch: "One gust silvers the leaves, bends the ones in the air and stirs the ones on the ground." },
  { scene: "tree", name: "Winter tree", label: "A fir tree growing and being decorated", watch: "Frost leads the growth and cools to green. Each bulb warms the needles beside it." },
  { scene: "lily", name: "Lily", label: "A butterfly over a red spider lily", watch: "Every wingbeat pushes the filaments below, and the wings cast gold on the petals." },
];

export default function AsciiSceneDemo() {
  const [scene, setScene] = React.useState<string>("desk");
  const now = SCENES.find((s) => s.scene === scene)!;
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", minWidth: 0 }}>
      <Tabs value={scene} onValueChange={setScene}>
        <TabsList aria-label="Scene" style={{ flexWrap: "wrap" }}>
          {SCENES.map((s) => (
            <Tab key={s.scene} value={s.scene}>
              {s.name}
            </Tab>
          ))}
        </TabsList>
      </Tabs>
      <div style={{ width: "100%", maxWidth: now.shape === "16 / 9" ? 1080 : 680, minHeight: 360, aspectRatio: now.shape ?? "12 / 13", marginInline: "auto", borderRadius: 14, overflow: "hidden" }}>
        <AsciiScene scene={now.scene} aria-label={now.label} />
      </div>
      <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)" }}>{now.watch}</p>
    </div>
  );
}
