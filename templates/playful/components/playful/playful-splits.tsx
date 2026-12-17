"use client";

import * as React from "react";
import { playfulConfig } from "@/lib/playful-config";
import { cn, useInView } from "@/lib/playful-utils";
import { Phone, SCREENS, PlayfulIcon } from "./playful-parts";

function Split({ item, flip }: { item: (typeof playfulConfig.splits)[number]; flip: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, "-20% 0px");
  const [shown, setShown] = React.useState(false);
  if (seen && !shown) setShown(true);
  const Screen = SCREENS[item.screen];
  return (
    <div ref={ref} id={item.id} className={cn("sp-split", flip && "sp-split-flip", shown && "is-in")}>
      <div className="sp-split-copy">
        <span className="sp-split-icon">
          <PlayfulIcon name={item.icon} className="size-4" />
        </span>
        <h2>
          {item.title.map((line, i) => (
            <React.Fragment key={i}>
              {i > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </h2>
        <p>{item.text}</p>
      </div>
      <div className={cn("sp-split-card", item.photo && "has-photo")}>
        {item.photo ? <img src={item.photo} alt="" className="sp-split-photo" /> : <div className="sp-split-fill" aria-hidden="true" />}
        <Phone tone="graphite" className="sp-split-phone">
          <Screen />
        </Phone>
      </div>
    </div>
  );
}

/** Feature rows that alternate sides: a short title and a phone in a card, sliding up as they come into view. */
export function PlayfulSplits({ className }: { className?: string }) {
  return (
    <section className={cn("sp-splits", className)} style={{ "--sp-accent": playfulConfig.brand.accent } as React.CSSProperties}>
      {playfulConfig.splits.map((s, i) => (
        <Split key={s.id} item={s} flip={i % 2 === 1} />
      ))}
    </section>
  );
}
