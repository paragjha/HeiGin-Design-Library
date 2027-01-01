"use client";

import * as React from "react";
import { paintSpace } from "./space-dots";

export type SpaceScene = "Moon" | "Eclipse" | "Saturn" | "Black hole" | "Comet" | "Landing";

export interface SpaceLoaderProps {
  scene: SpaceScene;
  /** Percentage from 0 to 100. Omit for an indeterminate loop. */
  value?: number;
  label?: string;
  className?: string;
}

/** A dot-matrix space journey with a distinct finish for each scene. */
export function SpaceLoader({ scene, value, label = scene, className }: SpaceLoaderProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const percent = value == null || !Number.isFinite(value) ? undefined : Math.max(0, Math.min(100, value));
  const progress = React.useRef(percent);
  const refresh = React.useRef<() => void>(() => {});
  React.useEffect(() => {
    progress.current = percent;
    refresh.current();
  }, [percent]);

  React.useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let visible = true;
    function draw() {
      window.clearTimeout(timer);
      if (!visible || document.hidden) return;
      const t = motion.matches ? 2.5 : performance.now() / 1000;
      paintSpace(ctx!, scene, progress.current === undefined ? (t % 5) / 5 : progress.current / 100, t);
      if (!motion.matches) timer = window.setTimeout(draw, 66);
    }
    refresh.current = draw;
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      draw();
    });
    observer.observe(el);
    motion.addEventListener("change", draw);
    document.addEventListener("visibilitychange", draw);
    draw();
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener("change", draw);
      document.removeEventListener("visibilitychange", draw);
    };
  }, [scene]);

  return (
    <div className={className} role="progressbar" aria-label={label} aria-valuenow={percent}
      style={{ display: "flex", alignItems: "center", gap: "5%", width: "100%", containerType: "inline-size", background: "#262626", color: "#fff" }}>
      <canvas aria-hidden="true" ref={canvas} width={480} height={128} style={{ width: "68%", height: "auto" }} />
      <span style={{ font: "max(12px, 4cqi)/1.16 Consolas, monospace", overflowWrap: "anywhere" }}>
        {label}
        <span style={{ display: "block", color: percent === 100 ? "#50ed74" : "#aaa" }}>
          {percent === 100 ? "✔ done" : percent === undefined ? "…" : Math.floor(percent) + "%"}
        </span>
      </span>
    </div>
  );
}

type SceneProps = Omit<SpaceLoaderProps, "scene">;

export function MoonLoader(props: SceneProps) {
  return <SpaceLoader {...props} scene="Moon" />;
}

export function EclipseLoader(props: SceneProps) {
  return <SpaceLoader {...props} scene="Eclipse" />;
}

export function SaturnLoader(props: SceneProps) {
  return <SpaceLoader {...props} scene="Saturn" />;
}

export function BlackHoleLoader(props: SceneProps) {
  return <SpaceLoader {...props} scene="Black hole" />;
}

export function CometLoader(props: SceneProps) {
  return <SpaceLoader {...props} scene="Comet" />;
}

export function LandingLoader(props: SceneProps) {
  return <SpaceLoader {...props} scene="Landing" />;
}
