import { createContext } from "react";
import type { SpaceScene } from "@heigin/ui";

export const sceneExports = {
  "Moon": "MoonLoader",
  "Eclipse": "EclipseLoader",
  "Saturn": "SaturnLoader",
  "Black hole": "BlackHoleLoader",
  "Comet": "CometLoader",
  "Landing": "LandingLoader",
} as const satisfies Record<SpaceScene, string>;

export const SpaceSelection = createContext<{ scene: SpaceScene; select: (scene: SpaceScene) => void }>({
  scene: "Moon",
  select: () => {},
});
