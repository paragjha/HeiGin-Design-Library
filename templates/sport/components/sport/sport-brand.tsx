"use client";

import * as React from "react";
import { sportConfig } from "@/lib/sport-config";
import { cn, prefersReducedMotion, useInView } from "@/lib/sport-utils";
import { Phone, ProfileScreen, SPORT_ICONS, SportIcon, Wordmark } from "./sport-parts";
import { StickScene } from "./sport-stick";

/** A range input drawn as a ruler of ticks with a grip, like a jog wheel. */
function TickSlider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="sp-ticks" style={{ "--v": (value - min) / (max - min) } as React.CSSProperties}>
      <span className="sr-only">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="sp-ticks-grip" aria-hidden="true" />
    </label>
  );
}

function Panel({ title, children, control, className }: { title: string | string[]; children: React.ReactNode; control?: React.ReactNode; className?: string }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className={cn("sp-panel", className)}>
      <div className="sp-panel-stage">{children}</div>
      <div className="sp-panel-foot">
        <h3>
          {lines.map((l, i) => (
            <React.Fragment key={i}>
              {i > 0 && <br />}
              {l}
            </React.Fragment>
          ))}
        </h3>
        {control}
      </div>
    </div>
  );
}

function LogoPanel() {
  const [amount, setAmount] = React.useState(1.2);
  const t = sportConfig.brandSystem.logo;
  return (
    <Panel title={t.title} control={<TickSlider label={t.hint} value={amount} min={0} max={2} step={0.01} onChange={setAmount} />}>
      <Wordmark boxes amount={amount} className="sp-panel-logo" />
    </Panel>
  );
}

function FlipPanel() {
  const t = sportConfig.brandSystem.flip;
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const [angle, setAngle] = React.useState(-24);
  const [touched, setTouched] = React.useState(false);
  const drag = React.useRef<{ x: number; a: number } | null>(null);
  const [dragging, setDragging] = React.useState(false);

  // until someone grabs it, the phone turns over on its own every few seconds
  React.useEffect(() => {
    if (!seen || touched || prefersReducedMotion()) return;
    const id = window.setInterval(() => setAngle((a) => (Math.round(a / 180) * 180 + 180 + (a < 0 ? -24 : 24)) % 720), 2600);
    return () => window.clearInterval(id);
  }, [seen, touched]);

  const flip = () => {
    setTouched(true);
    setAngle((a) => Math.round(a / 180) * 180 + 180);
  };
  return (
    <Panel
      title={t.title}
      control={
        <button type="button" className="sp-pill" onClick={flip}>
          Flip
        </button>
      }
    >
      <div
        ref={ref}
        className={cn("sp-flip", dragging && "is-dragging")}
        onPointerDown={(e) => {
          setTouched(true);
          drag.current = { x: e.clientX, a: angle };
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) setAngle(drag.current.a + (e.clientX - drag.current.x) * 0.8);
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
          setAngle((a) => Math.round(a / 180) * 180);
        }}
        aria-label={t.hint}
      >
        <div className="sp-flip-body" style={{ transform: `rotateY(${angle}deg)` }}>
          <div className="sp-flip-face">
            <Phone>
              <ProfileScreen />
            </Phone>
          </div>
          <div className="sp-flip-back">
            <div className="sp-camera" aria-hidden="true">
              <i />
              <i />
              <i />
              <b />
            </div>
            <span className="sp-sticker">
              <Wordmark amount={1} />
            </span>
          </div>
          <div className="sp-flip-edge sp-flip-edge-r" />
          <div className="sp-flip-edge sp-flip-edge-l" />
        </div>
      </div>
    </Panel>
  );
}

function IconsPanel() {
  const t = sportConfig.brandSystem.icons;
  const [icon, setIcon] = React.useState(t.set[1] ?? "calendar");
  const [depth, setDepth] = React.useState(1);
  const Icon = SPORT_ICONS[icon]!;
  return (
    <Panel
      title={t.title}
      control={
        <div className="sp-icon-controls">
          <div role="radiogroup" aria-label="Icon" className="sp-icon-row">
            {t.set.map((name) => (
              <button key={name} type="button" role="radio" aria-checked={name === icon} aria-label={name} onClick={() => setIcon(name)}>
                <SportIcon name={name} className="size-3.5" />
              </button>
            ))}
          </div>
          <TickSlider label="2D to 3D" value={depth} min={0} max={1} step={0.01} onChange={setDepth} />
        </div>
      }
    >
      <div className="sp-gizmo" style={{ "--d": depth } as React.CSSProperties}>
        <div className="sp-gizmo-spin">
          <div className="sp-gizmo-sphere" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          {Array.from({ length: 10 }, (_, i) => (
            <Icon key={i} className="sp-gizmo-layer" style={{ "--z": i } as React.CSSProperties} strokeWidth={2.4} aria-hidden="true" />
          ))}
        </div>
      </div>
    </Panel>
  );
}

function MotionPanel({ photos }: { photos: string[] }) {
  const m = sportConfig.brandSystem.motion;
  const head = React.useRef<HTMLDivElement>(null);
  return (
    <Panel title={m.title} className="sp-panel-wide">
      <div className="sp-motion">
        <StickScene tracks={m.tracks} photos={photos} seconds={m.seconds} onTime={(v) => head.current?.style.setProperty("--t", String(v))} />
        <div className="sp-timeline" aria-label="Animation timeline">
          {m.tracks.map((tr, i) => (
            <div key={i} className="sp-track">
              <span className="sp-track-face" style={photos[i] ? { backgroundImage: `url(${photos[i]})` } : undefined} />
              <span className="sp-track-lane">
                <span className={cn("sp-track-bar", tr.action === "trudge" && "is-muted")} style={{ left: `${tr.from * 100}%`, width: `${(tr.to - tr.from) * 100}%` }}>
                  {tr.action}
                </span>
              </span>
            </div>
          ))}
          <div ref={head} className="sp-playhead" aria-hidden="true" />
        </div>
      </div>
    </Panel>
  );
}

/** The brand system on black: a generative logo, a phone you turn over, icons that become 3D, and a scene driven by a timeline. */
export function SportBrandSystem({ className }: { className?: string }) {
  return (
    <section id="manifesto" className={cn("sp-brand", className)} style={{ "--sp-accent": sportConfig.brand.accent } as React.CSSProperties}>
      <h2 className="sr-only">{sportConfig.brandSystem.title}</h2>
      <div className="sp-brand-grid">
        <LogoPanel />
        <FlipPanel />
        <IconsPanel />
        <MotionPanel photos={sportConfig.closing.players} />
      </div>
    </section>
  );
}
