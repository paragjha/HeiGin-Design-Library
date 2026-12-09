"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import {
  createMoodTracker,
  startBorderBeam,
  type BorderBeamEngineHandle,
  type BorderBeamMood,
  type BorderBeamMoodReading,
  type BorderBeamRuntimeConfig,
  type BorderBeamState,
  type BorderBeamTheme,
  type BorderBeamVariant,
} from "./border-beam-engine";
import styles from "./border-beam.module.css";

export type {
  BorderBeamMood,
  BorderBeamMoodReading,
  BorderBeamState,
  BorderBeamTheme,
  BorderBeamVariant,
};

export interface BorderBeamProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visual style of the beam. `dither` draws a grid-aligned pixel matrix; `smooth` draws a continuous glowing stroke. */
  variant?: BorderBeamVariant;
  /** Emotional palette and motion profile. Ignored while `adaptive` is tracking live interaction. */
  mood?: BorderBeamMood;
  /** Beam intensity from `0` to `1` (brightness, spread and speed). Leave unset to follow the active mood. */
  intensity?: number;
  /** Lifecycle state: `active` orbits the border, `idle` holds a quiet shimmer, `completed` disperses into fading dither sparks. */
  state?: BorderBeamState;
  /** Tracks pointer velocity, sharp direction reversals and rapid clicks to shift mood and intensity in real time. */
  adaptive?: boolean;
  /** Called when `adaptive` mode updates the detected mood or score (rounded to 2 decimals). */
  onMoodChange?: (reading: BorderBeamMoodReading) => void;
  /** Custom CSS colour stops (hex, rgb, hsl or `var(--hg-…)`). Overrides the mood palette while keeping its motion. */
  colors?: readonly string[];
  /** Multiplier on the mood's orbit speed. */
  speed?: number;
  /** Number of beam arcs orbiting the perimeter simultaneously. */
  beamCount?: 1 | 2 | 3;
  /** Dither square size in CSS pixels (only applies to the `dither` variant). */
  pixelSize?: number;
  /** Core beam thickness scale in CSS pixels. */
  borderWidth?: number;
  /** Corner radius in CSS pixels. When omitted, reads the computed border-radius of the wrapped element (or parent in overlay mode). */
  radius?: number;
  /** Surface tone adaptation. `auto` inspects the wrapped surface so colours stay legible on both dark and light cards. */
  theme?: BorderBeamTheme;
  /** Freeze the beam on its current frame. */
  paused?: boolean;
  /** Renders inline (`inline-flex`) to hug compact elements like pills and buttons instead of filling container width. */
  inline?: boolean;
}

/**
 * Mood-adaptive border beam that traces any card, prompt box or pill with a dithered pixel matrix
 * (or smooth luminous stroke). Shifts colour, speed and dither spread across emotional states —
 * either controlled via `mood` and `intensity` or dynamically from pointer kinematics when `adaptive`
 * is enabled — and disperses into fading pixel sparks when `state` switches to `completed`.
 * Pauses off screen and paints a crisp still frame under reduced motion.
 */
export const BorderBeam = React.forwardRef<HTMLDivElement, BorderBeamProps>(function BorderBeam(
  {
    variant = "dither",
    mood = "neutral",
    intensity,
    state = "active",
    adaptive = false,
    onMoodChange,
    colors,
    speed = 1,
    beamCount = 2,
    pixelSize = 2.5,
    borderWidth = 2,
    radius,
    theme = "auto",
    paused = false,
    inline = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const beamRef = React.useRef<HTMLCanvasElement>(null);
  const glowRef = React.useRef<HTMLCanvasElement>(null);
  const engineRef = React.useRef<BorderBeamEngineHandle | null>(null);

  const [detectedMood, setDetectedMood] = React.useState<BorderBeamMood>("neutral");
  const liveMoodRef = React.useRef<BorderBeamMoodReading | null>(null);
  const onMoodChangeRef = React.useRef(onMoodChange);
  React.useEffect(() => {
    onMoodChangeRef.current = onMoodChange;
  }, [onMoodChange]);

  const configRef = React.useRef<BorderBeamRuntimeConfig>({
    variant,
    mood,
    intensity,
    state,
    colors,
    speed,
    beamCount,
    pixelSize,
    borderWidth,
    radius,
    theme,
    paused,
  });

  React.useEffect(() => {
    configRef.current = {
      variant,
      mood,
      intensity,
      state,
      colors,
      speed,
      beamCount,
      pixelSize,
      borderWidth,
      radius,
      theme,
      paused,
    };
    engineRef.current?.wake();
  }, [variant, mood, intensity, state, colors, speed, beamCount, pixelSize, borderWidth, radius, theme, paused]);

  // Adaptive pointer-kinematics mood detector (active only when `adaptive` is true)
  React.useEffect(() => {
    if (!adaptive) {
      liveMoodRef.current = null;
      return;
    }

    const tracker = createMoodTracker(0.05);
    let lastReportedMood: BorderBeamMood = "neutral";
    let lastReportedScore = -1;

    const emit = (reading: BorderBeamMoodReading) => {
      liveMoodRef.current = reading;
      if (reading.mood !== lastReportedMood || Math.abs(reading.intensity - lastReportedScore) >= 0.01) {
        lastReportedMood = reading.mood;
        lastReportedScore = reading.intensity;
        setDetectedMood(reading.mood);
        onMoodChangeRef.current?.(reading);
        engineRef.current?.wake();
      }
    };

    emit(tracker.read());

    const onPointerMove = (e: PointerEvent) => {
      emit(tracker.recordMove(e.clientX, e.clientY, e.timeStamp || performance.now()));
    };
    const onPointerDown = (e: PointerEvent) => {
      emit(tracker.recordClick(e.timeStamp || performance.now()));
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let lastTick = performance.now();
    const decayId = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.5, (now - lastTick) / 1000);
      lastTick = now;
      emit(tracker.tick(dt));
    }, 120);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.clearInterval(decayId);
      liveMoodRef.current = null;
    };
  }, [adaptive]);

  // Canvas renderer lifecycle
  React.useEffect(() => {
    const host = hostRef.current;
    const beam = beamRef.current;
    if (!host || !beam) return;
    const handle = startBorderBeam(
      host,
      beam,
      glowRef.current,
      () => configRef.current,
      () => liveMoodRef.current,
    );
    engineRef.current = handle;
    return () => {
      handle.destroy();
      engineRef.current = null;
    };
  }, []);

  const setRefs = (el: HTMLDivElement | null) => {
    hostRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  const activeMood = adaptive ? detectedMood : mood;
  const isOverlay = children === undefined || children === null;

  return (
    <div
      ref={setRefs}
      className={cn(isOverlay ? styles.overlay : styles.root, !isOverlay && inline && styles.inline, className)}
      aria-hidden={isOverlay ? true : undefined}
      data-variant={variant}
      data-mood={activeMood}
      data-state={state}
      data-adaptive={adaptive || undefined}
      data-theme-tone={theme === "auto" ? undefined : theme}
      {...props}
    >
      {children}
      <canvas ref={glowRef} className={styles.glow} aria-hidden="true" />
      <canvas ref={beamRef} className={styles.beam} data-border-beam="" aria-hidden="true" />
    </div>
  );
});
