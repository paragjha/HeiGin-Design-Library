"use client";

import * as React from "react";
import { playfulConfig } from "@/lib/playful-config";
import { cn } from "@/lib/playful-utils";
import { Wordmark } from "./playful-parts";
import { PlayfulNav } from "./playful-hero";
import { StickScene } from "./playful-stick";

const CLOSING_TRACKS = [
  { action: "run", from: 0, to: 0.6 },
  { action: "run", from: 0.1, to: 0.7 },
  { action: "idle", from: 2, to: 2 },
  { action: "raise", from: 0, to: 1 },
  { action: "run", from: 0.3, to: 0.9 },
  { action: "run", from: 0.2, to: 0.8 },
];

/** The orange close: two lines, a sentence, and the group celebrating under them. */
export function PlayfulClosing({ className }: { className?: string }) {
  const c = playfulConfig.closing;
  return (
    <section id="download" className={cn("sp-closing", className)} style={{ "--sp-accent": playfulConfig.brand.accent } as React.CSSProperties}>
      <div className="sp-closing-top">
        <Wordmark className="sp-closing-mark" amount={0.8} />
        <PlayfulNav solid />
      </div>
      <h2 className="sp-closing-title">
        {c.headline[0]}
        <br />
        {c.headline[1]}
      </h2>
      <p className="sp-closing-text">{c.text}</p>
      <a href={c.cta.href} className="sp-closing-cta">
        {c.cta.label}
      </a>
      <StickScene tracks={CLOSING_TRACKS} photos={c.crew} seconds={7} tone="light" className="sp-closing-scene" />
    </section>
  );
}
