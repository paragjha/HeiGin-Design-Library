"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { playfulConfig } from "@/lib/playful-config";
import { cn, easeInOut, seg, useScrollProgress } from "@/lib/playful-utils";
import { Phone, ProfileScreen, PlayfulIcon, Wordmark } from "./playful-parts";

export function PlayfulNav({ solid = false, className }: { solid?: boolean; className?: string }) {
  const n = playfulConfig.nav;
  return (
    <div className={cn("sp-nav", solid && "is-solid", className)}>
      <a href={n.secondary.href} className="sp-nav-secondary">
        {n.secondary.label}
      </a>
      <a href={n.primary.href} className="sp-nav-primary">
        {n.primary.label} <ArrowRight className="size-3" aria-hidden="true" />
      </a>
    </div>
  );
}

/** The nav pinned over the whole page: quiet over the hero's opening, solid once you scroll, gone where the close shows its own. */
export function PlayfulPinnedNav() {
  const [state, setState] = React.useState({ solid: false, hidden: false });
  React.useEffect(() => {
    const update = () => {
      const close = document.getElementById("download")?.getBoundingClientRect().top ?? Infinity;
      const next = { solid: window.scrollY > window.innerHeight * 0.6, hidden: close < 80 };
      setState((s) => (s.solid === next.solid && s.hidden === next.hidden ? s : next));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return <PlayfulNav solid={state.solid} className={cn("sp-nav-pinned", state.hidden && "is-hidden")} />;
}

/**
 * The opening: an orange flash with the wordmark, then a dark hero. Scroll and the letters part to let a
 * phone rise between them, the page warms to orange, and five feature cards settle under the phone.
 */
export function PlayfulHero({ className, nav = true }: { className?: string; nav?: boolean }) {
  const cfg = playfulConfig.hero;
  const root = React.useRef<HTMLElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const [solid, setSolid] = React.useState(false);
  const [active, setActive] = React.useState(0);

  useScrollProgress(root, (p) => {
    const s = stage.current?.style;
    if (!s) return;
    s.setProperty("--text", String(seg(p, 0.02, 0.16)));
    s.setProperty("--split", String(easeInOut(seg(p, 0.08, 0.4))));
    s.setProperty("--phone", String(easeInOut(seg(p, 0.12, 0.46))));
    s.setProperty("--warm", String(seg(p, 0.1, 0.42)));
    s.setProperty("--cards", String(seg(p, 0.42, 0.7)));
    setSolid(p > 0.3);
  });

  return (
    <section ref={root} className={cn("sp-hero", className)} style={{ "--sp-accent": playfulConfig.brand.accent } as React.CSSProperties}>
      <div ref={stage} className="sp-hero-stage">
        <div className="sp-hero-warm" aria-hidden="true" />
        {nav && <PlayfulNav solid={solid} />}

        <h1 className="sp-hero-mark">
          <Wordmark
            letterStyle={(i, n) => {
              const mid = (n - 1) / 2;
              const side = i < mid ? -1 : i > mid ? 1 : 0;
              return { "--side": side, "--from-mid": Math.abs(i - mid) } as React.CSSProperties;
            }}
          />
        </h1>

        <div className="sp-hero-copy">
          <p className="sp-hero-headline">{cfg.headline}</p>
          <p className="sp-hero-text">{cfg.text}</p>
        </div>

        <div className="sp-hero-phone">
          <Phone>
            <ProfileScreen />
          </Phone>
        </div>

        <ul className="sp-hero-cards">
          {cfg.features.map((f, i) => (
            <li key={f.label} style={{ "--i": i } as React.CSSProperties}>
              <button
                type="button"
                className={cn("sp-feature", i === active && "is-active")}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
              >
                <span className="sp-feature-label">
                  <span className="sp-feature-icon">
                    <PlayfulIcon name={f.icon} className="size-3" />
                  </span>
                  {f.label}
                </span>
                <span className="sp-feature-text">{f.text}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="sp-intro" aria-hidden="true">
          <Wordmark />
        </div>
      </div>
    </section>
  );
}
