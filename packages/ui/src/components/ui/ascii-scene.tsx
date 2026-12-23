"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { playAscii, type AsciiPlayer } from "./ascii-engine";
import { ASCII_SCENES, treeAt } from "./ascii-scenes";
import styles from "./ascii-scene.module.css";

export type AsciiSceneName = "fireworks" | "snowfall" | "ginkgo" | "tree" | "lily" | "desk" | "monitor" | "knight" | "crossing" | "train" | "lake";

export interface AsciiSceneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Which scene plays. */
  scene: AsciiSceneName;
  /** For `tree`: how much of a job is done, 0 to 1. The tree stands that tall behind a line of frost, then lights up at 1. With an aria-label it is announced as a progress bar. */
  progress?: number;
}

/** A small world drawn in type, where every character is lit by the ones around it. Fills its parent; give it an aria-label if it carries meaning. */
export const AsciiScene = React.forwardRef<HTMLDivElement, AsciiSceneProps>(function AsciiScene({ scene, progress, className, ...props }, ref) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const player = React.useRef<AsciiPlayer | null>(null);
  const done = scene === "tree" && progress !== undefined ? Math.min(1, Math.max(0, progress || 0)) : undefined; // an empty file is 0 of 0: NaN

  React.useEffect(() => {
    player.current = playAscii(canvas.current!, ASCII_SCENES[scene]);
    return player.current.stop;
  }, [scene]);

  React.useEffect(() => player.current?.aim(done === undefined ? undefined : treeAt(done)), [scene, done]);

  const role =
    done === undefined
      ? { role: "img" }
      : { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": done < 1 ? Math.min(99, Math.round(done * 100)) : 100 };

  return (
    <div ref={ref} {...(props["aria-label"] ? role : { "aria-hidden": true })} {...props} className={cn(styles.scene, className)}>
      <canvas ref={canvas} />
    </div>
  );
});
