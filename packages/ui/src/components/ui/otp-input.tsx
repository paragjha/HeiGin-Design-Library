"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { glyphPoints, lerpPoints, pathFrom, type OtpGlyph, type Point } from "./otp-glyphs";
import styles from "./otp-input.module.css";

export type OtpStatus = "idle" | "verifying" | "error" | "success";

export interface OtpInputProps {
  /** Number of slots. Default 6. */
  length?: number;
  /** The code so far, digits only. Controlled when set. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once every slot is filled. */
  onComplete?: (value: string) => void;
  /**
   * `verifying` sweeps a highlight across the code, `error` tints it red and then clears it,
   * `success` turns each digit into a tick, left to right. Set it back to `idle` with an empty
   * value to sweep the ticks back into dashes.
   */
  status?: OtpStatus;
  /** Clear the code this long after `status` turns to `error`. Pass `false` to keep it. Default 900. */
  clearOnError?: number | false;
  /** Accessible name of the field. Default "One-time code". */
  label?: string;
  /** What a screen reader hears when the status changes. */
  messages?: Partial<Record<Exclude<OtpStatus, "idle">, string>>;
  name?: string;
  id?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
}

const DEFAULT_MESSAGES = { verifying: "Checking the code…", error: "That code didn't work. Try again.", success: "Code accepted." };
const STAGGER_MS = 66;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** One slot's stroke. Moving to a new glyph moves each point of the stroke straight to its partner. */
function MorphGlyph({ glyph, delay, duration }: { glyph: OtpGlyph; delay: number; duration: number }) {
  const path = React.useRef<SVGPathElement>(null);
  const current = React.useRef<Point[]>(glyphPoints(glyph));
  // The first stroke only; after that the effect writes `d` itself, frame by frame.
  const [initial] = React.useState(() => pathFrom(glyphPoints(glyph)));

  React.useEffect(() => {
    const el = path.current;
    const to = glyphPoints(glyph);
    const from = current.current;
    if (!el || from === to) return;
    if (reducedMotion()) {
      current.current = to;
      el.setAttribute("d", pathFrom(to));
      return;
    }
    let raf = 0;
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const k = Math.min(1, (now - start) / duration);
      current.current = k === 1 ? to : lerpPoints(from, to, easeOut(k));
      el.setAttribute("d", pathFrom(current.current));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => (raf = requestAnimationFrame(tick)), delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [glyph, delay, duration]);

  return (
    <svg className={styles.glyph} viewBox="0 0 40 64" aria-hidden="true">
      <path ref={path} d={initial} />
    </svg>
  );
}

/**
 * A one-time code field: dash placeholders in soft tiles, a caret tile that slides to the next
 * slot, and digits drawn as single strokes that grow out of the dash. While the code is checked a
 * highlight sweeps across it; a wrong code tints red and clears, a right one turns into ticks.
 * One real input underneath, so typing, pasting and SMS autofill work as usual.
 */
export const OtpInput = React.forwardRef<HTMLInputElement, OtpInputProps>(function OtpInput(
  {
    length = 6,
    value: valueProp,
    defaultValue = "",
    onChange,
    onComplete,
    status = "idle",
    clearOnError = 900,
    label = "One-time code",
    messages,
    name,
    id,
    autoFocus,
    disabled,
    className,
  },
  ref,
) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = (valueProp ?? own).replace(/\D/g, "").slice(0, length);
  const [focused, setFocused] = React.useState(false);
  const statusId = React.useId();

  const set = React.useCallback(
    (next: string) => {
      if (valueProp === undefined) setOwn(next);
      onChange?.(next);
      if (next.length === length) onComplete?.(next);
    },
    [valueProp, onChange, onComplete, length],
  );

  // Sweep left to right whenever the ticks come in or go out. Set during render so the first
  // frame of the change already carries the stagger.
  const [prevStatus, setPrevStatus] = React.useState(status);
  const [sweep, setSweep] = React.useState(false);
  if (prevStatus !== status) {
    setPrevStatus(status);
    setSweep((status === "success") !== (prevStatus === "success"));
  }
  React.useEffect(() => {
    if (!sweep) return;
    const t = setTimeout(() => setSweep(false), length * STAGGER_MS + 400);
    return () => clearTimeout(t);
  }, [sweep, length]);

  const latest = React.useRef(set);
  React.useEffect(() => {
    latest.current = set;
  });
  React.useEffect(() => {
    if (status !== "error" || clearOnError === false) return;
    const t = setTimeout(() => latest.current(""), clearOnError);
    return () => clearTimeout(t);
  }, [status, clearOnError]);

  const full = value.length === length;
  const caretAt = Math.min(value.length, length - 1);
  const showCaret = focused && !disabled && status === "idle";
  const message = status === "idle" ? "" : (messages?.[status] ?? DEFAULT_MESSAGES[status]);

  const glyphFor = (i: number): OtpGlyph => {
    if (status === "success") return "check";
    return i < value.length ? (value[i] as OtpGlyph) : "dash";
  };

  return (
    <div
      className={cn(styles.root, className)}
      data-status={status}
      data-full={full || undefined}
      data-sweep={sweep || undefined}
      data-disabled={disabled || undefined}
      style={{ "--otp-length": length } as React.CSSProperties}
    >
      <input
        ref={ref}
        id={id}
        name={name}
        className={styles.field}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={length}
        spellCheck={false}
        autoFocus={autoFocus}
        disabled={disabled}
        aria-label={label}
        aria-invalid={status === "error" || undefined}
        aria-describedby={statusId}
        value={value}
        readOnly={status === "verifying" || status === "success"}
        onChange={(e) => set(e.target.value.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        // Keep the caret at the end: slots fill and empty from the right.
        onSelect={(e) => {
          const el = e.currentTarget;
          if (el.selectionStart !== el.value.length) el.setSelectionRange(el.value.length, el.value.length);
        }}
      />
      <div className={styles.row} aria-hidden="true">
        <span
          className={styles.caret}
          data-visible={showCaret || undefined}
          style={{ "--otp-pos": caretAt } as React.CSSProperties}
        />
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className={styles.tile}
            data-filled={i < value.length || undefined}
            data-active={(showCaret && i === caretAt) || undefined}
            style={{ "--i": i } as React.CSSProperties}
          >
            <MorphGlyph glyph={glyphFor(i)} delay={sweep ? i * STAGGER_MS : 0} duration={sweep ? 240 : 170} />
          </span>
        ))}
      </div>
      <span id={statusId} className={styles.status} role="status">
        {message}
      </span>
    </div>
  );
});
