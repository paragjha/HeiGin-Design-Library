import * as React from "react";
import { SpaceLoader, type SpaceScene } from "@heigin/ui";

import { SpaceSelection, sceneExports } from "../../lib/space-selection";

const scenes = Object.keys(sceneExports) as SpaceScene[];

export default function SpaceTerminal() {
  const { scene: selected, select } = React.useContext(SpaceSelection);
  const [value, setValue] = React.useState(9);
  React.useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let timer: number;
    function play() {
      clearInterval(timer);
      if (media.matches) return setValue(51);
      timer = window.setInterval(() => setValue(Math.min(100, Math.floor(9 + ((performance.now()-start)%7000)*.018))), 55);
    }
    play();
    media.addEventListener("change", play);
    return () => { clearInterval(timer); media.removeEventListener("change", play); };
  }, []);
  return (
    <div className="space-terminal">
      <div className="space-terminal__bar">
        <span aria-hidden="true" />
        HeiGin · Space loaders
      </div>
      <div className="space-terminal__grid" role="group" aria-label="Choose a loader to import">
        {scenes.map(scene => (
          <div key={scene} className="space-terminal__item">
            <SpaceLoader scene={scene} value={value} />
            <button type="button" aria-label={`Select ${scene} loader`} aria-pressed={selected === scene} onClick={() => select(scene)}>
              <span aria-hidden="true">{selected === scene ? "✓" : ""}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
