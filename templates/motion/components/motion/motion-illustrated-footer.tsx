"use client";

import * as React from "react";
import { HeiGinMark } from "@heigin/ui";
import { motionConfig } from "@/lib/motion-config";
import { cn, prefersReducedMotion } from "@/lib/motion-utils";

/** Place in the flock (px across and down), size, and where in its wingbeat each bird starts. */
const FLOCK = [
  [0, 10, 1, 0],
  [56, 0, 0.95, -0.4],
  [122, 8, 1, -0.75],
  [38, 34, 0.9, -0.2],
  [92, 38, 0.95, -0.6],
] as const;
const FAR = [
  [0, 0, 0.42, -0.3],
  [190, 22, 0.36, -0.7],
] as const;

function Birds({ birds, className }: { birds: readonly (readonly [number, number, number, number])[]; className: string }) {
  return (
    <div className={cn("mo-if-flock", className)}>
      {birds.map(([x, y, scale, delay]) => (
        <svg key={x} viewBox="0 0 44 30" width={44 * scale} style={{ left: x, top: y, "--beat": `${delay}s` } as React.CSSProperties}>
          <path className="mo-if-wing mo-if-wing-far" d="M20 15C20 10 23 5 29 1C28 6 28 11 26 15Z" />
          <path d="M2 16.5C8 14.5 14 13.6 21 13.8C28 14 33 12.6 37 11.6C39 11 41 11.3 43 12.6C40 13 38 13.8 36 14.8C31 17.6 25 19 18 18.4C12 18 7 17.6 2 16.5Z" />
          <path className="mo-if-wing" d="M15 15C13 9 9 4 3 1C12 2 21 7 25 15Z" />
        </svg>
      ))}
    </div>
  );
}

/** A footer over a wide one-colour illustration that prints itself from the top down, with birds crossing the sky. */
export function MotionIllustratedFooter({ className }: { className?: string }) {
  const cfg = motionConfig.illustratedFooter;
  const { brand } = motionConfig;
  const root = React.useRef<HTMLElement>(null);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) return setShown(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        el.toggleAttribute("data-live", !!entry?.isIntersecting); // the birds rest while nobody is looking
        if (entry?.isIntersecting) setShown(true);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <footer
      ref={root}
      className={cn("mo-if", className)}
      data-shown={shown}
      style={{ "--mo-if-ink": cfg.colors.ink, "--mo-if-paper": cfg.colors.paper } as React.CSSProperties}
    >
      <div className="mo-if-text">
        <div className="mo-if-in mo-if-about">
          <a href={brand.href} className="mo-if-brand">
            {brand.logoSrc ? <img src={brand.logoSrc} alt="" width={30} height={30} className="object-contain" /> : <HeiGinMark size={30} />}
            {brand.name}
          </a>
          <p>{cfg.text}</p>
          <small>{cfg.note}</small>
        </div>
        <nav aria-label="Footer">
          {cfg.columns.map((col) => (
            <div key={col.label} className="mo-if-in">
              <h3>{col.label}</h3>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mo-if-scene" aria-hidden="true">
        <div className="mo-if-art" data-engrave={cfg.engrave}>
          <div className="mo-if-print">{cfg.image ? <img src={cfg.image} alt="" loading="lazy" /> : <span />}</div>
        </div>
        <Birds birds={FAR} className="mo-if-far" />
        <Birds birds={FLOCK} className="mo-if-near" />
      </div>
    </footer>
  );
}
