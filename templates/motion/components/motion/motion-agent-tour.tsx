"use client";

import * as React from "react";
import { RotateCcw, User } from "lucide-react";
import { motionConfig } from "@/lib/motion-config";
import { cn, prefersReducedMotion } from "@/lib/motion-utils";

type Box = { x: number; y: number; w: number; h: number };
type Agent = { x: number; y: number };
const RULER = 20;

/** A tiny seeded random, so the cursors and the streak grid look the same on every run. */
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function Img({ src, className }: { src?: string; className?: string }) {
  return src ? (
    <img src={src} alt="" className={cn("block size-full object-cover", className)} />
  ) : (
    <div className={cn("size-full bg-[linear-gradient(135deg,#ece7f5,#f6e4dc_55%,#e3ecf3)]", className)} />
  );
}

function Cursor({ color }: { color: string }) {
  return (
    <svg width="14" height="15" viewBox="0 0 14 15" aria-hidden="true">
      <path d="M1.5 1.2 12.6 6.1 7.4 7.6 5.3 13.1Z" fill={color} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** The portfolio the swarm builds. Every element marked data-layer is one placed layer. */
function Page() {
  const p = motionConfig.tour.page;
  const rand = seeded(7);
  const streak = Array.from({ length: 26 * 7 }, () => rand());
  return (
    <div className="tr-page mx-auto w-full max-w-[600px] px-6 pb-24 pt-14 text-[#1f1f1f] sm:ml-[27%] sm:mr-0 sm:px-0">
      <div className="flex items-center gap-3">
        <div data-layer className="size-11 overflow-hidden rounded-[12px]">
          <Img src={p.photo} />
        </div>
        <div>
          <div data-layer className="text-[13px] font-medium">{p.name}</div>
          <div data-layer className="text-[11px] text-[#737373]">{p.role}</div>
        </div>
      </div>
      <p data-layer className="mt-5 max-w-[470px] text-[13px] leading-[1.55]">{p.bio}</p>
      <p data-layer className="mt-3 text-[13px] leading-[1.55] text-[#404040]">{p.links}</p>

      <div className="mt-12 flex items-baseline justify-between">
        <span data-layer className="text-[11px] text-[#737373]">{p.workTitle}</span>
        <span data-layer className="text-[12px] tracking-[0.3em] text-[#a3a3a3]" aria-hidden="true">
          ← →
        </span>
      </div>
      {/* a carousel that runs off the right edge, the way a work strip does on a real portfolio */}
      <div className="mt-3 flex w-[160%] gap-3">
        {p.work.map((w) => (
          <figure key={w.title} data-layer className="m-0 w-1/3 flex-none">
            <div className="aspect-[3/2] overflow-hidden rounded-[8px] bg-[#f4f4f4] shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">
              <Img src={w.src} />
            </div>
            <figcaption className="mt-1.5 text-[11px] text-[#404040]">{w.title}</figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-12 flex items-baseline justify-between">
        <span data-layer className="text-[11px] text-[#737373]">{p.notesTitle}</span>
        <span data-layer className="text-[11px] text-[#a3a3a3]">{p.notesMeta}</span>
      </div>
      <div className="relative mt-4 h-[330px]">
        {p.notes.map((n, i) => (
          <figure
            key={n.caption}
            data-layer
            className="tr-polaroid absolute m-0 w-[34%] bg-[#fbfaf7] p-1.5 pb-6 shadow-[0_10px_24px_-10px_rgb(0_0_0/0.35)]"
            style={{
              left: `${[0, 27, 62, 8, 38, 66][i % 6]}%`,
              top: `${[4, 22, 0, 150, 128, 156][i % 6]}px`,
              rotate: `${[-5, 3, -2, 4, -3, 6][i % 6]}deg`,
              zIndex: [1, 3, 2, 4, 6, 5][i % 6],
            }}
          >
            <div className="aspect-[4/3] overflow-hidden">
              <Img src={n.src} />
            </div>
            <figcaption className="absolute bottom-1 left-2 font-serif text-[10.5px] italic text-[#525252]">{n.caption}</figcaption>
          </figure>
        ))}
      </div>

      <div data-layer className="mt-10 text-[11px] text-[#737373]">{p.talksTitle}</div>
      <ul className="m-0 mt-2 list-none p-0">
        {p.talks.map((t) => (
          <li key={t.title} data-layer className="flex items-baseline justify-between gap-4 border-b border-[#f0f0f0] py-2 text-[12px]">
            <span>{t.title}</span>
            <span className="shrink-0 text-[11px] text-[#a3a3a3]">{t.meta}</span>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex items-baseline justify-between">
        <span data-layer className="text-[11px] text-[#737373]">{p.quoteTitle}</span>
        <span data-layer className="text-[11px] tabular-nums tracking-[0.12em] text-[#a3a3a3]" aria-hidden="true">
          {p.quoteCount} ← →
        </span>
      </div>
      <blockquote data-layer className="m-0 mt-2 max-w-[460px] text-[14px] leading-[1.5]">{p.quote}</blockquote>
      <div data-layer className="mt-2 text-[11px] text-[#737373]">{p.quoteBy}</div>

      <div className="mt-12 flex items-baseline justify-between">
        <span data-layer className="text-[11px] text-[#737373]">{p.videosTitle}</span>
        <span data-layer className="text-[11px] text-[#a3a3a3]">{p.videosLink}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
        {p.videos.map((v) => (
          <figure key={v.title} data-layer className="m-0">
            <div className="relative aspect-video overflow-hidden rounded-[8px] bg-[#f4f4f4] shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">
              <Img src={v.src} className="object-top" />
            </div>
            <figcaption className="mt-1.5 flex gap-1.5">
              <span className="mt-px size-4 flex-none overflow-hidden rounded-full">
                <Img src={p.photo} />
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 block text-[10.5px] leading-[1.3]">{v.title}</span>
                <span className="block text-[9.5px] text-[#a3a3a3]">{v.meta}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div data-layer className="mt-12 text-[11px] text-[#737373]">{p.contributionsTitle}</div>
      <div data-layer className="mt-1 text-[12px]">{p.contributions}</div>
      <div data-layer className="mt-3 grid w-fit grid-flow-col grid-rows-7 gap-[3px]">
        {streak.map((v, i) => (
          <span
            key={i}
            className="size-[9px] rounded-[2px]"
            style={{ background: v < 0.3 ? "#f3f3f3" : `rgb(249 115 22 / ${0.25 + v * 0.75})` }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * A page built in front of you by a swarm of agent cursors: each layer is measured with a labelled
 * selection, placed, and the page scrolls to follow the build. The toolbar counts layers, switches
 * speed and plays it again. Starts when the section comes into view and loops.
 */
export function MotionAgentTour({ className }: { className?: string }) {
  const cfg = motionConfig.tour;
  const root = React.useRef<HTMLElement>(null);
  const viewport = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const layers = React.useRef<HTMLElement[]>([]);
  const [total, setTotal] = React.useState(0);
  const [placed, setPlaced] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const [sel, setSel] = React.useState<Box | null>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  const [hint, setHint] = React.useState(false);
  // Before the first layer the swarm gathers round an empty page and reads it.
  const [scan, setScan] = React.useState(true);
  const [agents, setAgents] = React.useState<Agent[]>(() => {
    const r = seeded(3);
    return Array.from({ length: cfg.agents }, () => ({ x: 280 + r() * 360, y: 200 + r() * 220 }));
  });
  const [reduced] = React.useState(prefersReducedMotion);

  const reveal = (el: HTMLElement) => el.classList.add("is-on");
  const reset = React.useCallback(() => {
    layers.current.forEach((el) => el.classList.remove("is-on"));
    viewport.current?.scrollTo({ top: 0 });
    setPlaced(0);
    setSel(null);
    setScan(true);
  }, []);

  React.useEffect(() => {
    layers.current = Array.from(content.current?.querySelectorAll<HTMLElement>("[data-layer]") ?? []);
    setTotal(layers.current.length);
    if (reduced) {
      layers.current.forEach(reveal);
      setPlaced(layers.current.length);
      return;
    }
    const io = new IntersectionObserver(([e]) => setRunning(!!e?.isIntersecting), { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, [reduced]);

  // One layer per step: scroll it into view, send an agent, select and measure it, then place it.
  React.useEffect(() => {
    if (!running || reduced) return;
    const vp = viewport.current;
    const box = content.current;
    if (!vp || !box) return;
    if (placed >= total) {
      setSel(null);
      const t = setTimeout(reset, 2600);
      return () => clearTimeout(t);
    }
    if (placed === 0 && scan) {
      const cx = vp.clientWidth / 2;
      const cy = vp.clientHeight / 2;
      const flock = (seed: number) => {
        const r = seeded(seed);
        // two loose flocks on either side of the placeholder, the odd one out wandering
        setAgents((list) =>
          list.map((_, i) => {
            const side = i % 2 ? 1 : -1;
            return i === 0
              ? { x: cx + 20 + r() * 60, y: cy + 40 + r() * 40 }
              : { x: cx + side * (40 + r() * 90), y: cy - 60 * side + (r() - 0.5) * 70 };
          }),
        );
      };
      flock(5);
      const ms = 2200 / speed;
      const t1 = setTimeout(() => flock(9), ms * 0.4);
      const t2 = setTimeout(() => flock(13), ms * 0.75);
      const t3 = setTimeout(() => setScan(false), ms);
      return () => [t1, t2, t3].forEach(clearTimeout);
    }
    if (placed === 0) {
      setHint(true);
      setTimeout(() => setHint(false), 2600);
    }
    const el = layers.current[placed]!;
    const base = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const b = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    if (b.y + b.h > vp.scrollTop + vp.clientHeight * 0.78 || b.y < vp.scrollTop) {
      vp.scrollTo({ top: Math.max(0, b.y - vp.clientHeight * 0.32), behavior: "smooth" });
    }
    const ms = cfg.step / speed;
    const who = placed % cfg.agents;
    const rand = seeded(placed + 11);
    setAgents((list) =>
      list.map((a, i) => {
        if (i === who) return { x: b.x + Math.min(b.w * 0.6, 40 + rand() * b.w * 0.5), y: b.y + b.h * (0.35 + rand() * 0.4) };
        // the rest drift around the part of the page being built
        if (rand() < 0.45) return { x: Math.max(8, b.x - 160 + rand() * 520), y: b.y - 140 + rand() * 320 };
        return a;
      }),
    );
    const t1 = setTimeout(() => setSel(b), ms * 0.45);
    const t2 = setTimeout(() => reveal(el), ms * 0.6);
    const t3 = setTimeout(() => setPlaced((n) => n + 1), ms);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [running, reduced, placed, total, speed, cfg.step, cfg.agents, reset, scan]);

  const progress = total ? placed / total : 0;
  const shownAvatars = cfg.avatars.slice(0, 5);

  return (
    <section ref={root} className={cn("tr relative overflow-hidden px-[var(--mo-margin)] py-[clamp(48px,7vw,104px)]", className)}>
      <div className="absolute inset-0" aria-hidden="true">
        {cfg.backdrop ? (
          <img src={cfg.backdrop} alt="" className="size-full scale-110 object-cover blur-[18px]" />
        ) : (
          <div className="size-full bg-[radial-gradient(60%_80%_at_0%_100%,#e8c7b2,transparent),radial-gradient(60%_70%_at_100%_0%,#b9d3e8,transparent),#cfdde8]" />
        )}
      </div>

      <div className="tr-window relative mx-auto aspect-[4/5] max-w-[1120px] overflow-hidden rounded-[18px] bg-white shadow-[0_40px_80px_-30px_rgb(20_30_50/0.45)] sm:aspect-[16/10]">
        {/* rulers */}
        <div className={cn("tr-ruler-x absolute inset-x-0 top-0 z-20 h-5 bg-[#1d1d1f]", running && placed > 0 && "is-on")} aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="absolute top-[5px] text-[8.5px] tabular-nums text-[#8a8a8e]" style={{ left: RULER + (i + 1) * 100 - 8 }}>
              {(i + 1) * 100}
            </span>
          ))}
          {sel && <span className="absolute inset-y-0 bg-[#3b82f6]/35" style={{ left: RULER + sel.x, width: sel.w }} />}
        </div>
        <div className={cn("tr-ruler-y absolute bottom-0 left-0 top-5 z-20 w-5 bg-[#1d1d1f]", running && placed > 0 && "is-on")} aria-hidden="true">
          {sel && <span className="absolute inset-x-0 bg-[#3b82f6]/35" style={{ top: sel.y - scrollTop, height: sel.h }} />}
        </div>

        <div
          ref={viewport}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          className="tr-viewport absolute inset-0 overflow-y-auto"
        >
          <div ref={content} className="relative">
            <Page />

            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {sel && (
                <>
                  <div className="tr-guide-v absolute bottom-0 top-0" style={{ left: sel.x }} />
                  <div className="tr-guide-v absolute bottom-0 top-0" style={{ left: sel.x + sel.w }} />
                  <div className="tr-guide-h absolute left-0 right-0" style={{ top: sel.y }} />
                  <div className="tr-guide-h absolute left-0 right-0" style={{ top: sel.y + sel.h }} />
                  <div key={`${sel.x},${sel.y}`} className="tr-sel absolute" style={{ left: sel.x - 2, top: sel.y - 2, width: sel.w + 4, height: sel.h + 4 }}>
                    <span className="tr-handle left-[-3px] top-[-3px]" />
                    <span className="tr-handle right-[-3px] top-[-3px]" />
                    <span className="tr-handle bottom-[-3px] left-[-3px]" />
                    <span className="tr-handle bottom-[-3px] right-[-3px]" />
                    <span className="absolute left-1/2 top-[calc(100%+5px)] -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-[#3b82f6] px-1.5 py-[2px] text-[9.5px] font-medium tabular-nums text-white">
                      {Math.round(sel.w)} × {Math.round(sel.h)}
                    </span>
                  </div>
                </>
              )}
              {!reduced &&
                agents.map((a, i) => (
                  <div
                    key={i}
                    className="tr-agent absolute left-0 top-0"
                    style={{ transform: `translate(${a.x}px, ${a.y}px)`, transitionDuration: `${(cfg.step / speed) * (0.9 + (i % 4) * 0.15)}ms` }}
                  >
                    <Cursor color={cfg.colors[i % cfg.colors.length]!} />
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* the empty page the swarm reads before it builds */}
        {!reduced && (
          <div
            className={cn(
              "pointer-events-none absolute left-1/2 top-1/2 z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[9px] bg-[#dcdcde] text-[#a1a1a6] transition-opacity duration-500",
              scan && placed === 0 ? "opacity-100" : "opacity-0",
            )}
            aria-hidden="true"
          >
            <User className="size-5" />
          </div>
        )}

        {/* the toolbar */}
        <div className="absolute bottom-3.5 left-1/2 z-30 -translate-x-1/2">
          <div className={cn("tr-hint absolute bottom-[calc(100%+8px)] right-10 whitespace-nowrap rounded-[7px] bg-[#1d1d1f] px-2.5 py-1.5 text-[10.5px] text-white", hint && "is-on")} aria-hidden="true">
            {cfg.hint}
          </div>
          <div className="flex items-center gap-3 rounded-[11px] bg-[#1d1d1f] py-1.5 pl-2 pr-1.5 text-[11px] text-white shadow-[0_10px_30px_-8px_rgb(0_0_0/0.5)]">
            <div className={cn("flex", scan && placed === 0 && running && "hidden")} aria-hidden="true">
              {(shownAvatars.length ? shownAvatars : Array.from({ length: 5 }, (_, i) => ({ src: "", initials: "AGHMT"[i]! }))).map((a, i) => (
                <span
                  key={i}
                  className="-ml-1 grid size-[18px] place-items-center overflow-hidden rounded-full text-[8px] font-semibold ring-2 ring-[#1d1d1f] first:ml-0"
                  style={{ background: cfg.colors[i % cfg.colors.length] }}
                >
                  {a.src ? <img src={a.src} alt="" className="size-full object-cover" /> : a.initials}
                </span>
              ))}
            </div>
            {scan && placed === 0 && running ? (
              <span className="tr-scanning whitespace-nowrap pl-1 pr-10 text-white/75">{cfg.scanning}</span>
            ) : (
              <>
                <span className="whitespace-nowrap">
                  <b className="font-medium">{cfg.agents}</b> <span className="text-white/60">{cfg.agentsLabel}</span>
                </span>
                <span className="whitespace-nowrap tabular-nums">
                  <b className="font-medium">{placed}</b> <span className="text-white/60">/ {total} {cfg.layersLabel}</span>
                </span>
                <span className="relative hidden h-[3px] w-14 overflow-hidden rounded-full bg-white/15 sm:block" aria-hidden="true">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-[#3b82f6] transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
                </span>
              </>
            )}
            <button
              type="button"
              aria-pressed={running}
              onClick={() => setRunning((r) => !r)}
              className={cn("rounded-[7px] px-2.5 py-1 transition-colors", running ? "bg-[#2563eb] text-white" : "text-white/85 hover:bg-white/10")}
            >
              {running ? cfg.playing : cfg.play}
            </button>
            <button type="button" onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))} className="w-7 rounded-[7px] py-1 tabular-nums text-white/85 hover:bg-white/10" aria-label={`Speed ${speed}×`}>
              {speed}×
            </button>
            <button
              type="button"
              onClick={() => {
                reset();
                setRunning(true);
              }}
              className="grid size-6 place-items-center rounded-[7px] text-white/85 hover:bg-white/10"
              aria-label={cfg.replay}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
