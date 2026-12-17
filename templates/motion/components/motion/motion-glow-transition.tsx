"use client";

import * as React from "react";
import { BatteryFull, Signal, Sparkles, Wifi } from "lucide-react";
import { HeiGinMark } from "@heigin/ui";
import { motionConfig } from "@/lib/motion-config";
import { chaser, clamp01, cn, cubicBezier, lerp, power3Out, prefersReducedMotion } from "@/lib/motion-utils";

const SCRUB_S = 0.55;
const rise = cubicBezier(0.55, 0, 0.3, 1);
const push = cubicBezier(0.6, 0, 0.25, 1);
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/** The blueprint the arc uncovers: the screen's outline and its blocks, measured. */
function Blueprint({ draw }: { draw: React.RefObject<SVGSVGElement | null> }) {
  const boxes = [
    [28, 120, 244, 96],
    [28, 236, 244, 30],
    [28, 300, 244, 52],
    [28, 362, 244, 52],
    [28, 424, 244, 52],
    [28, 500, 244, 44],
  ];
  return (
    <svg ref={draw} className="gt-blueprint absolute inset-0 m-auto h-full w-full" viewBox="0 0 300 600" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="296" height="596" rx="44" pathLength={1} />
      <rect x="104" y="16" width="92" height="26" rx="13" pathLength={1} />
      <path d="M28 72 H150 M28 88 H210" pathLength={1} />
      {boxes.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="10" pathLength={1} />
      ))}
      <g className="gt-labels">
        {boxes.slice(2, 5).map(([x, y, w, h], i) => (
          <text key={i} x={(x ?? 0) + 4} y={(y ?? 0) - 3}>
            {w} × {h}
          </text>
        ))}
        <text x="214" y="114">244 × 96</text>
      </g>
    </svg>
  );
}

function Screen() {
  const s = motionConfig.glow.screen;
  return (
    <div className="gt-screen-ui flex h-full flex-col bg-[#07080c] px-[7%] pt-[5%] text-white">
      <div className="flex items-center justify-between text-[clamp(11px,1.7vh,16px)] font-medium">
        <span>{s.time}</span>
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <Signal className="size-[1.1em]" />
          <Wifi className="size-[1.1em]" />
          <BatteryFull className="size-[1.3em]" />
        </span>
      </div>
      <svg className="mx-auto mt-[9%] w-[58%] text-white/80" viewBox="0 0 160 70" fill="none" aria-hidden="true">
        <path d="M10 52 C8 34 30 38 44 36 C60 34 66 22 80 20 C96 18 92 8 104 8 M104 8 v-4 M44 36 C60 52 90 50 112 52 C126 53 130 60 142 62" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="104" cy="6" r="3" fill="currentColor" />
      </svg>
      <div className="mt-[10%] text-[clamp(13px,2.2vh,22px)] leading-[1.5]">
        <div className="text-white">{s.greeting}</div>
        {s.lines.map((l) => (
          <div key={l.lead} className="text-white/45">
            {l.lead} <span className="text-white">{l.value}</span>
          </div>
        ))}
      </div>
      <div className="mt-[9%] rounded-[12px] bg-[linear-gradient(180deg,#e9e9ee,#a7a7b0)] py-[3.2%] text-center text-[clamp(12px,1.9vh,18px)] font-medium text-[#111]">
        {s.cta}
      </div>
      <div className="mt-[9%] text-[clamp(13px,2.1vh,20px)]">{s.listTitle}</div>
      {s.list.map((row) => (
        <div key={row.name} className="mt-[3%] flex items-center justify-between rounded-[10px] bg-white/[0.06] px-[5%] py-[3.5%]">
          <div>
            <div className="text-[clamp(12px,1.8vh,17px)]">{row.name}</div>
            <div className="text-[clamp(10px,1.4vh,13px)] text-white/45">{row.meta}</div>
          </div>
          <div className="text-[clamp(13px,2vh,19px)]">{row.value}</div>
        </div>
      ))}
    </div>
  );
}

/**
 * A dark hero with a violet horizon glowing at its foot. Scroll and the horizon rises into a vast arc that
 * sweeps over the page; behind it a blueprint of the app draws itself, fills in as the real screen and the
 * camera pushes in. The scroll is scrubbed with a short catch-up so the motion stays smooth on a wheel.
 */
export function MotionGlowTransition({ className }: { className?: string }) {
  const cfg = motionConfig.glow;
  const root = React.useRef<HTMLElement>(null);
  const hero = React.useRef<HTMLDivElement>(null);
  const scene = React.useRef<HTMLDivElement>(null);
  const arc = React.useRef<HTMLDivElement>(null);
  const wire = React.useRef<SVGSVGElement>(null);
  const device = React.useRef<HTMLDivElement>(null);
  const screen = React.useRef<HTMLDivElement>(null);
  const readouts = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    const time = chaser(reduced ? 0 : SCRUB_S, power3Out);
    let raf = 0;
    let last = -1;

    const paint = (p: number) => {
      const W = el.clientWidth;
      const H = window.innerHeight;
      const a = rise(seg(p, 0.06, 0.5));
      const rx = lerp(0.52 * W, 1.7 * W, a);
      const ry = lerp(0.2 * H, 1.7 * H, a);
      const top = lerp(0.84 * H, -1.5 * H, a);
      const cy = top + ry;
      if (arc.current) {
        const s = arc.current.style;
        s.width = `${2 * rx}px`;
        s.height = `${2 * ry}px`;
        s.transform = `translate(${W / 2 - rx}px, ${top}px)`;
        s.opacity = String(1 - seg(p, 0.42, 0.52));
        s.setProperty("--haze", String(1 - seg(p, 0.1, 0.34)));
      }
      if (scene.current) scene.current.style.clipPath = `ellipse(${rx}px ${ry}px at 50% ${cy}px)`;
      if (hero.current) {
        const h = seg(p, 0.12, 0.3);
        hero.current.style.opacity = String(1 - h);
        hero.current.style.filter = `blur(${h * 8}px)`;
        hero.current.style.transform = `translateY(${-h * 40}px)`;
      }
      const d = seg(p, 0.22, 0.46);
      wire.current?.style.setProperty("--draw", String(1 - d));
      wire.current?.style.setProperty("--labels", String(seg(p, 0.36, 0.44) * (1 - seg(p, 0.5, 0.56))));
      if (readouts.current) readouts.current.style.opacity = String(seg(p, 0.3, 0.4) * (1 - seg(p, 0.52, 0.6)));
      if (screen.current) screen.current.style.opacity = String(seg(p, 0.47, 0.58));
      if (device.current) {
        const z = push(seg(p, 0.62, 0.96));
        device.current.style.transform = `translateY(${z * 26}%) scale(${lerp(1, 1.9, z)})`;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      let p = span > 0 ? clamp01(-r.top / span) : 0;
      if (reduced) p = p < 0.5 ? 0 : 1;
      time.set(p, now);
      const v = time.get(now);
      if (Math.abs(v - last) > 0.0004) {
        last = v;
        paint(v);
      }
      if (!time.settled(now)) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    paint(0);
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);

  const c = cfg.colors;
  return (
    <section
      ref={root}
      className={cn("gt relative h-[360vh]", className)}
      style={{ "--gt-rim": c.rim, "--gt-core": c.core, "--gt-haze": c.haze, background: c.night } as React.CSSProperties}
    >
      <div className="sticky top-0 h-screen overflow-hidden text-white">
        {/* what the arc uncovers */}
        <div ref={scene} className="gt-scene absolute inset-0" aria-hidden="true">
          <div ref={readouts} className="gt-readouts absolute inset-0 opacity-0">
            <div className="absolute left-[6%] top-[38%] grid gap-1 font-mono text-[10px] text-[#8b93c9]/70">
              {["padding 24", "radius 44", "gap 12", "grid 4pt", "blur 0.4", "fill 6%"].map((t) => (
                <span key={t} className="flex items-center gap-3">
                  {t} <span className="h-px w-8 bg-current" />
                </span>
              ))}
            </div>
            <div className="absolute right-[6%] top-[40%] grid gap-2 font-mono text-[10px] text-[#8b93c9]/70">
              {[0.8, 0.5, 0.65].map((w, i) => (
                <span key={i} className="flex items-center gap-3">
                  {["spacing", "density", "scale"][i]}
                  <span className="h-[5px] w-24 bg-[repeating-linear-gradient(90deg,currentColor_0_1px,transparent_1px_4px)]" style={{ width: `${w * 110}px` }} />
                </span>
              ))}
            </div>
            <div className="gt-construct absolute inset-x-0 top-[62%] border-t border-dashed border-[#8b93c9]/25" />
          </div>
          <div className="absolute inset-0 grid place-items-center pt-[4vh]">
            <div ref={device} className="relative aspect-[300/600] h-[78vh] origin-[50%_30%] will-change-transform">
              <Blueprint draw={wire} />
              <div ref={screen} className="gt-screen absolute inset-[0.4%] overflow-hidden rounded-[13%/6.5%] opacity-0">
                <Screen />
              </div>
            </div>
          </div>
        </div>

        {/* the horizon */}
        <div ref={arc} className="gt-arc pointer-events-none absolute left-0 top-0 rounded-[50%]" aria-hidden="true" />

        {/* the hero */}
        <div ref={hero} className="absolute inset-0 flex flex-col will-change-[opacity,transform,filter]">
          <nav className="flex items-center justify-center gap-[clamp(14px,3vw,44px)] pt-5 text-[13px] text-white/80" aria-label="Main">
            {cfg.nav.slice(0, Math.ceil(cfg.nav.length / 2)).map((n) => (
              <a key={n} href={`#${n.toLowerCase()}`} className="hidden hover:text-white sm:inline">
                {n}
              </a>
            ))}
            <span className="text-white"><HeiGinMark size={22} /></span>
            {cfg.nav.slice(Math.ceil(cfg.nav.length / 2)).map((n) => (
              <a key={n} href={`#${n.toLowerCase()}`} className="hidden hover:text-white sm:inline">
                {n}
              </a>
            ))}
          </nav>
          <div className="flex flex-1 flex-col items-center justify-center px-6 pb-[16vh] text-center">
            <h2 className="text-[clamp(28px,3.4vw,46px)] font-normal leading-tight tracking-[-0.025em]">{cfg.headline}</h2>
            <div className="mt-6 flex gap-2.5">
              <a href={cfg.primary.href} className="rounded-full bg-white px-5 py-2.5 text-[13.5px] text-[#0b0b10] transition-transform hover:scale-[1.03]">
                {cfg.primary.label}
              </a>
              <a href={cfg.secondary.href} className="gt-ask inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[13.5px]">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {cfg.secondary.label}
              </a>
            </div>
          </div>
          <dl className="absolute inset-x-0 bottom-[24vh] m-0 flex justify-center">
            {cfg.stats.map((s, i) => (
              <div key={s.label} className={cn("px-[clamp(16px,3vw,44px)] text-center", i > 0 && "border-l border-white/12")}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="m-0 text-[clamp(16px,1.5vw,21px)]">{s.value}</dd>
                <dd className="m-0 mt-0.5 text-[11px] text-white/50" aria-hidden="true">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
