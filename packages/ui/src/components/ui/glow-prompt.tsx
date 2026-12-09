"use client";

import * as React from "react";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "../../lib/cn";
import { startPixelGlow, type PixelGlowState } from "./pixel-glow";
import styles from "./glow-prompt.module.css";

export interface GlowPromptProps {
  /** The prompt text, when you control it. Pair with onValueChange. */
  value?: string;
  /** The starting text when uncontrolled. Uncontrolled prompts clear themselves after a submit. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the text on Enter (Shift+Enter adds a line) or the send button. Not called while working or empty. */
  onSubmit?: (value: string) => void;
  /** The agent is working on the last prompt: the glow speeds up and the send button turns into a stop button. */
  working?: boolean;
  /** Called by the stop button while working. */
  onStop?: () => void;
  placeholder?: string;
  /** Accessible name of the text box. Default "Prompt". */
  label?: string;
  /** Controls on the left of the bar, such as an attach button. GlowPromptChip fits them to the bar. */
  leading?: React.ReactNode;
  /** Controls on the right of the bar, before the send button, such as a model picker. */
  trailing?: React.ReactNode;
  /** A line in the strip tucked under the prompt, such as a tip. */
  hint?: React.ReactNode;
  /** Small actions at the end of that strip. */
  hintActions?: React.ReactNode;
  disabled?: boolean;
  /** Labels for the send and stop buttons. Defaults "Send" and "Stop". */
  submitLabel?: string;
  stopLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * A dark prompt bar with a rainbow pixel equalizer glowing along its lower edge. The glow idles in
 * a slow wave, jumps while you type and races while the agent works, when the send button turns
 * into a stop button. Holds still under reduced motion.
 */
export const GlowPrompt = React.forwardRef<HTMLTextAreaElement, GlowPromptProps>(function GlowPrompt(
  {
    value,
    defaultValue = "",
    onValueChange,
    onSubmit,
    working = false,
    onStop,
    placeholder = "Describe what you want to build…",
    label = "Prompt",
    leading,
    trailing,
    hint,
    hintActions,
    disabled = false,
    submitLabel = "Send",
    stopLabel = "Stop",
    className,
    style,
  },
  ref,
) {
  const [inner, setInner] = React.useState(defaultValue);
  const text = value ?? inner;
  const area = React.useRef<HTMLTextAreaElement | null>(null);
  const pixels = React.useRef<HTMLCanvasElement>(null);
  const glow = React.useRef<HTMLCanvasElement>(null);
  const typedAt = React.useRef(-Infinity);
  const live = React.useRef({ working, hasText: text.length > 0 });
  React.useEffect(() => {
    live.current = { working, hasText: text.length > 0 };
  }, [working, text]);

  const setRefs = (el: HTMLTextAreaElement | null) => {
    area.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  React.useEffect(() => {
    const canvas = pixels.current;
    if (!canvas) return;
    return startPixelGlow(canvas, glow.current, (): PixelGlowState => {
      const { working: busy, hasText } = live.current;
      const since = performance.now() - typedAt.current;
      const typing = since < 1400 ? 0.55 * (1 - since / 1400) : 0;
      return { energy: busy ? 0.9 : Math.min(1, 0.28 + (hasText ? 0.1 : 0) + typing), drift: busy ? 70 : 14 };
    });
  }, []);

  // Grow with the text, up to a cap where it starts to scroll.
  React.useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [text]);

  const change = (next: string) => {
    typedAt.current = performance.now();
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const canSend = !disabled && !working && text.trim().length > 0;
  const submit = () => {
    if (!canSend) return;
    onSubmit?.(text);
    if (value === undefined) setInner("");
  };

  return (
    <div className={cn(styles.root, className)} style={style}>
      <div className={styles.card} data-working={working || undefined} data-disabled={disabled || undefined}>
        <canvas ref={glow} className={styles.glow} aria-hidden="true" />
        <canvas ref={pixels} className={styles.pixels} aria-hidden="true" />
        <textarea
          ref={setRefs}
          className={styles.input}
          value={text}
          rows={1}
          placeholder={placeholder}
          aria-label={label}
          disabled={disabled}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <div className={styles.bar}>
          <div className={styles.side}>{leading}</div>
          <div className={styles.side}>
            {trailing}
            {working ? (
              <button type="button" className={styles.send} data-stop="" aria-label={stopLabel} onClick={onStop}>
                <Square aria-hidden="true" size={12} fill="currentColor" strokeWidth={0} />
              </button>
            ) : (
              <button type="button" className={styles.send} aria-label={submitLabel} disabled={!canSend} onClick={submit}>
                <ArrowUp aria-hidden="true" size={16} strokeWidth={2.4} />
              </button>
            )}
          </div>
        </div>
        <span className={styles.srOnly} role="status">
          {working ? "Working on it" : ""}
        </span>
      </div>
      {(hint || hintActions) && (
        <div className={styles.hint}>
          <span className={styles.hintText}>{hint}</span>
          {hintActions && <span className={styles.hintActions}>{hintActions}</span>}
        </div>
      )}
    </div>
  );
});

export interface GlowPromptChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** An icon before the label. With no label the chip is round; give it an aria-label. */
  icon?: React.ReactNode;
}

/** A small translucent pill for the GlowPrompt bar and hint strip: an attach button, a model picker trigger, a hint action. */
export const GlowPromptChip = React.forwardRef<HTMLButtonElement, GlowPromptChipProps>(function GlowPromptChip(
  { icon, children, className, type = "button", ...props },
  ref,
) {
  return (
    <button ref={ref} type={type} className={cn(styles.chip, className)} data-icon-only={children == null || children === "" || undefined} {...props}>
      {icon && (
        <span className={styles.chipIcon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </button>
  );
});
