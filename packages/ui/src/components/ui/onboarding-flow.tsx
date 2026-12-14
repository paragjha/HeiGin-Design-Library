"use client";

import * as React from "react";
import { ChevronLeft, X } from "lucide-react";
import { cn } from "../../lib/cn";
import palette from "../../lib/night.module.css";
import { Badge } from "./badge";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Card } from "./card";
import { Kbd } from "./kbd";
import { VisuallyHidden } from "./visually-hidden";
import styles from "./onboarding-flow.module.css";

export interface OnboardingStep {
  title: string;
  category?: string;
  description?: React.ReactNode;
  content?: React.ReactNode;
  artwork?: React.ReactNode;
  /** Put artwork before the copy for a welcome screen, or above the title on a centred screen. */
  artworkPosition?: "left" | "right" | "top";
  disabled?: boolean;
}

export interface OnboardingFlowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Screens in order. Omit artwork to centre the screen. Keep form values in the parent. */
  steps: OnboardingStep[];
  /** Called when the user finishes the last screen. */
  onFinish: () => void;
  /** Show a dismiss control and handle Escape when provided. */
  onDismiss?: () => void;
  /** Receives the new zero-based position on forward and backward navigation. */
  onStepChange?: (index: number) => void;
  /** Last action label. Defaults to Get started. */
  finishLabel?: string;
}

/** Dark, keyboard-navigable setup sequence with split or centred screens and a progress rail. */
export const OnboardingFlow = React.forwardRef<HTMLDivElement, OnboardingFlowProps>(function OnboardingFlow(
  { steps, onFinish, onDismiss, onStepChange, finishLabel = "Get started", className, onKeyDown, ...props }, ref,
) {
  const [position, setPosition] = React.useState(0);
  const index = Math.min(position, steps.length - 1);
  const step = steps[index];
  const heading = React.useRef<HTMLHeadingElement>(null);
  const last = index === steps.length - 1;

  React.useEffect(() => {
    if (position !== index && index >= 0) setPosition(index);
  }, [position, index]);

  if (!step) return null;
  function move(next: number) {
    if (next === steps.length) return onFinish();
    setPosition(next);
    onStepChange?.(next);
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <Card ref={ref} as="section" padding="none" className={cn(palette.night, styles.flow, className)}
      aria-label="Onboarding" {...props}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.repeat || e.nativeEvent.isComposing) return;
        if (e.key === "Escape" && onDismiss) {
          e.preventDefault();
          onDismiss();
        }
        if (e.key === "Enter" && !step.disabled &&
          (e.target === heading.current || (e.target instanceof HTMLInputElement && e.target.type === "text"))) {
          e.preventDefault();
          move(index + 1);
        }
      }}>
      {onDismiss && <IconButton className={styles.close} icon={<X />} label="Close onboarding" size="sm"
        variant="secondary" onClick={onDismiss} />}
      <div className={styles.layout} data-layout={step.artwork ? step.artworkPosition ?? "right" : "top"}>
        <div className={styles.copy}>
          {step.category && <Badge size="sm">{step.category}</Badge>}
          <h2 ref={heading} tabIndex={-1} aria-live="polite">
            <VisuallyHidden>Step {index + 1} of {steps.length}. </VisuallyHidden>
            <span key={index}>{step.title}</span>
          </h2>
          <div key={index} className={styles.body}>
            {step.description && <div className={styles.description}>{step.description}</div>}
            {step.content}
          </div>
        </div>
        {step.artwork && <div key={index} className={styles.art}>{step.artwork}</div>}
      </div>
      <div className={styles.footer}>
        {index > 0 ? <IconButton size="sm" label="Previous step" icon={<ChevronLeft />} onClick={() => move(index - 1)} /> : <span className={styles.spacer} />}
        <div className={styles.rail} aria-hidden="true">
          {steps.map((_, i) => <span key={i} data-active={index === i} />)}
        </div>
        <Button className={styles.next} variant="secondary" disabled={step.disabled} trailingIcon={<Kbd aria-hidden="true">↵</Kbd>}
          onClick={() => move(index + 1)}>{last ? finishLabel : "Continue"}</Button>
      </div>
    </Card>
  );
});
