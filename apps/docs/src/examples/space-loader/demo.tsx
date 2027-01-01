import * as React from "react";
import { SpaceLoader, type SpaceScene } from "@heigin/ui";

const scenes: SpaceScene[] = ["Moon", "Eclipse", "Saturn", "Black hole", "Comet", "Landing"];

export default function SpaceTerminal() {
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
    <div style={{ width: "100%", maxWidth: 480, background: "#ebe5de", containerType: "inline-size", overflow: "hidden" }}>
      <div style={{ margin: "5.55% 0 0 5.55%", borderTopLeftRadius: "4cqi", overflow: "hidden", boxShadow: "0 3cqi 7cqi #33241145", background: "#262626", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "2.4cqi", padding: "2.25cqi 3.5cqi", background: "#393d3c", color: "#c4c8c7", font: "bold 3.9cqi/1 Arial" }}>
          {["#f54e55","#fbc238","#33dc47"].map(background => <span key={background} style={{ background, width: "3.9cqi", height: "3.9cqi", borderRadius: "50%" }}/>)}
          <span style={{ marginLeft: "7.6cqi", width: "4.5cqi", height: "3cqi", background: "linear-gradient(#9cd8fa,#71b4dc)", borderRadius: ".35cqi", position: "relative" }}><span style={{ position: "absolute", top: "-.3cqi", left: 0, width: "2cqi", height: ".5cqi", background: "#80bce3" }}/></span> ben — -zsh — 80×32
        </div>
        <div style={{ padding: "1.2cqi 2.8cqi 3.2cqi", font: "2.9cqi/4.7cqi Consolas, monospace" }}>
          Last login: Thu Dec 31 12:15:57 on ttys000<br/>
          ben@Bens-MacBook-Air ~ % cli-kit space
          <div style={{ display: "grid", gap: "3.35cqi", width: "73cqi", marginTop: "1.4cqi" }}>
            {scenes.map(scene => <SpaceLoader key={scene} scene={scene} value={value} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
