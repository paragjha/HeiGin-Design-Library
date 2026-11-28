"use client";

import * as React from "react";
import { ArrowRight, ArrowUpRight, Check, Minus, Plus, X } from "lucide-react";
import { Avatar, ChannelMark } from "@heigin/ui";
import { launchConfig } from "@/lib/launch-config";
import { capacityCurves, cn, hash01, parseInline, prefersReducedMotion, scrollStep, useInView } from "@/lib/launch-utils";
import { BrandMark } from "@/components/launch/launch-brand";
import { LaunchPanel } from "@/components/launch/launch-panels";
import { SERVICE_LOGOS, ServiceLogo, type ServiceName } from "@/components/launch/launch-logos";

/**
 * A cream routing page: channel streams flowing into a centred hero card, a launch banner, tabs that
 * change as you scroll past them, a dark section where leads are scored against a bar and routed to
 * agents, a conversation-volume chart with capacity milestones, a call to action, questions and a footer.
 */
export function LaunchRoutingPage({ className }: { className?: string }) {
  const c = launchConfig.routingPage;
  return (
    <div className={cn("lrt min-h-svh", className)}>
      <header className="lrt-head sticky top-0 z-30">
        <div className="lrt-frame flex h-16 items-center justify-between gap-6">
          <div className="flex items-center gap-10">
            <a href={launchConfig.brand.href} className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
              <BrandMark size={20} />
              {launchConfig.brand.name}
            </a>
            <nav aria-label="Main" className="hidden md:block">
              <ul className="m-0 flex list-none gap-7 p-0 text-[14px]">
                {c.nav.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="lrt-link">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex items-center gap-5">
            <a href={c.signIn.href} className="lrt-link text-[14px] max-sm:hidden">
              {c.signIn.label}
            </a>
            <a href={c.demo.href} className="lrt-btn lrt-btn-blue">
              {c.demo.label}
            </a>
          </div>
        </div>
      </header>
      <main>
        <Hero />
        <News />
        <Built />
        <Routing />
        <Capacity />
        <Final />
        <Questions />
      </main>
      <Footer />
    </div>
  );
}

/* ── Canvas plumbing ─────────────────────────────────────────── */

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void | "done";
/** The moment a still frame shows: late enough that every reveal has finished. */
const SETTLED = 30;

/**
 * Keeps a canvas at its box size (at most 2x density) and paints it at `fps` while it is on screen.
 * `t` counts seconds from the first time it came into view. Under reduced motion, or with `animate`
 * off, it paints one settled frame per resize; a paint that returns "done" stops its own loop.
 */
function useCanvas(paint: Paint, { animate = true, fps = 30 }: { animate?: boolean; fps?: number } = {}) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const paintRef = React.useRef(paint);
  // Runs before the effect below, so the first frame already paints with the latest props.
  React.useEffect(() => {
    paintRef.current = paint;
  });
  React.useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const still = !animate || prefersReducedMotion();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let start = -1;
    let done = false;
    const draw = (now: number) => {
      if (!w || !h) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      done = paintRef.current(ctx, w, h, still ? SETTLED : start < 0 ? 0 : (now - start) / 1000) === "done";
    };
    const loop = (now: number) => {
      if (done) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / fps) return;
      last = now;
      draw(now);
    };
    const resize = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      draw(performance.now());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e?.isIntersecting) return;
      if (start < 0) start = performance.now();
      if (still) draw(performance.now());
      else raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    resize();
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [animate, fps]);
  return ref;
}

const GLYPHS = Array.from("+#O*-@×=");
const MONO = "500 12px 'Geist Mono', ui-monospace, monospace";
type Stream = { sx: number; sy: number; tx: number; ty: number; color: string; seed: number };

/** Glyphs flowing along a straight stream towards its target: sparse far out, packed and brighter near the end. */
function drawStream(ctx: CanvasRenderingContext2D, s: Stream, t: number, { gap = 22, speed = 2.2, track = true } = {}) {
  const dx = s.tx - s.sx;
  const dy = s.ty - s.sy;
  const m = Math.max(1, Math.floor(Math.hypot(dx, dy) / gap));
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  if (track) {
    ctx.globalAlpha = 0.13;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(s.sx, s.sy);
    ctx.lineTo(s.tx, s.ty);
    ctx.stroke();
  }
  const off = t * speed;
  const shift = Math.floor(off);
  for (let j = 0; j <= m; j++) {
    const u = (j + off - shift) / m;
    if (u > 1) break;
    const g = j - shift; // the glyph's own index, unchanged as it moves along
    if (hash01(s.seed, g) > 0.16 + 0.72 * u * u) continue;
    ctx.globalAlpha = 0.28 + 0.67 * u;
    ctx.fillText(GLYPHS[Math.floor(hash01(g, s.seed + 7) * GLYPHS.length)]!, s.sx + dx * u, s.sy + dy * u);
  }
  ctx.globalAlpha = 1;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** A colour along a run of hex stops, for x from 0 to 1. */
function mixStops(stops: readonly (readonly [number, string])[], x: number) {
  let i = 0;
  while (i < stops.length - 2 && x > stops[i + 1]![0]) i++;
  const [x0, c0] = stops[i]!;
  const [x1, c1] = stops[i + 1]!;
  const f = Math.min(1, Math.max(0, (x - x0) / (x1 - x0 || 1)));
  const a = rgb(c0);
  const b = rgb(c1);
  return `rgb(${a.map((v, k) => Math.round(v + (b[k]! - v) * f)).join(",")})`;
}

function Rich({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) => (part.kind === "bold" ? <strong key={i}>{part.value}</strong> : <React.Fragment key={i}>{part.value}</React.Fragment>))}
    </>
  );
}

function TwoTone({ lines, tone = "lrt-blue" }: { lines: readonly string[]; tone?: string }) {
  return (
    <>
      {lines[0]}
      <br />
      <span className={tone}>{lines[1]}</span>
    </>
  );
}

/* ── Hero ────────────────────────────────────────────────────── */

// Where the service tiles sit: [share of the gutter beside the card, % down the hero]. Logos past the last spot are left out.
const FROM_SPOTS = [
  [0.62, 25],
  [0.5, 50],
  [0.8, 62],
  [0.6, 75],
] as const;
const TO_SPOTS = [
  [0.4, 22],
  [0.72, 36],
  [0.22, 51],
  [0.6, 63],
  [0.32, 76],
] as const;
const CARD_HALF = 300; // half the card's max width

/** Height for a mark in a `box`-px slot, so wide wordmarks shrink to fit the tile's width instead of spilling out. */
function logoSize(name: ServiceName, box: number) {
  const m = SERVICE_LOGOS[name];
  return Math.min(box, (box * 1.75 * m.h) / m.w);
}
const FROM_INK = ["#7d6fe2", "#5b70e0", "#9384ea", "#4a62d6"];
const TO_INK = ["#36b3d6", "#53c2da", "#2a9fc7", "#6ccde2"];

function Hero() {
  const c = launchConfig.routingPage;
  const box = React.useRef<HTMLElement>(null);
  const card = React.useRef<HTMLDivElement>(null);
  const tiles = React.useRef<(HTMLSpanElement | null)[]>([]);
  const from = c.hero.from.slice(0, FROM_SPOTS.length);
  const to = c.hero.to.slice(0, TO_SPOTS.length);
  const canvas = useCanvas((ctx, w, h, t) => {
    const b = box.current?.getBoundingClientRect();
    const k = card.current?.getBoundingClientRect();
    if (!b || !k) return;
    const L = k.left - b.left;
    const R = k.right - b.left;
    const T = k.top - b.top;
    const B = k.bottom - b.top;
    ctx.font = MONO;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const narrow = w < 768;
    const n = narrow ? 9 : 15;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const sway = Math.sin(t * 0.5 + i * 1.7) * 10;
      if (narrow) {
        // The card fills a phone's width, so the streams fall from the top and rise from the bottom instead.
        const tx = L + (R - L) * (0.15 + 0.7 * f);
        drawStream(ctx, { sx: -0.3 * w + 1.6 * w * f + sway, sy: -30, tx, ty: T, color: FROM_INK[i % 4]!, seed: i + 1 }, t);
        drawStream(ctx, { sx: 1.3 * w - 1.6 * w * f - sway, sy: h + 30, tx, ty: B, color: TO_INK[i % 4]!, seed: i + 101 }, t);
      } else {
        const ty = (T + B) / 2 + (f - 0.5) * (B - T) * 0.62;
        drawStream(ctx, { sx: -40, sy: -0.15 * h + 1.3 * h * f + sway, tx: L, ty, color: FROM_INK[i % 4]!, seed: i + 1 }, t);
        drawStream(ctx, { sx: w + 40, sy: -0.15 * h + 1.3 * h * f - sway, tx: R, ty, color: TO_INK[i % 4]!, seed: i + 101 }, t);
      }
    }
    // An elbow line from each visible tile to the card's nearest edge.
    ctx.strokeStyle = "#8d93c4";
    ctx.fillStyle = "#8d93c4";
    ctx.lineWidth = 1;
    tiles.current.forEach((el, i) => {
      if (!el || !el.offsetParent) return;
      const r = el.getBoundingClientRect();
      const left = r.right < k.left;
      const x0 = (left ? r.right : r.left) - b.left;
      const y0 = r.top - b.top + r.height / 2;
      const x1 = left ? L : R;
      const y1 = Math.min(B - 28, Math.max(T + 28, y0));
      const xm = x0 + (x1 - x0) * (0.35 + 0.3 * hash01(i, 5));
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(xm, y0);
      ctx.lineTo(xm, y1);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.fillRect(x1 - 2.5, y1 - 2.5, 5, 5);
    });
    ctx.globalAlpha = 1;
  });
  const tile = (name: ServiceName, spot: readonly [number, number], i: number, right: boolean) => (
    <span
      key={name}
      ref={(el) => void (tiles.current[i] = el)}
      className="lrt-tile max-lg:hidden"
      style={{ left: `calc(${right ? `50% + ${CARD_HALF}px + ` : ""}(50% - ${CARD_HALF}px) * ${spot[0]})`, top: `${spot[1]}%` }}
    >
      <ServiceLogo name={name} size={logoSize(name, 30)} />
    </span>
  );
  return (
    <section ref={box} className="lrt-hero relative isolate overflow-hidden">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full" />
      <span aria-hidden="true" className="lrt-px lrt-px-a" />
      <span aria-hidden="true" className="lrt-px lrt-px-b" />
      <div aria-hidden="true">
        {from.map((name, i) => tile(name, FROM_SPOTS[i]!, i, false))}
        {to.map((name, i) => tile(name, TO_SPOTS[i]!, from.length + i, true))}
      </div>
      <div ref={card} className="lrt-card lrt-rise relative mx-auto flex w-full max-w-[600px] flex-col items-center px-6 py-12 text-center sm:px-12">
        <p className="lrt-muted m-0 text-[15px]">{c.hero.eyebrow}</p>
        <h1 className="lrt-display m-0 mt-5 text-[clamp(38px,4.6vw,56px)]">
          <TwoTone lines={c.hero.title} />
        </h1>
        <a href={c.start.href} className="lrt-btn lrt-btn-blue mt-8 h-12 w-full gap-2 text-[15px]">
          {c.start.label}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
        <a href={c.demo.href} className="lrt-under mt-6 text-[14px] font-medium">
          {c.demo.label}
        </a>
      </div>
    </section>
  );
}

/* ── Launch banner ───────────────────────────────────────────── */

function News() {
  const n = launchConfig.routingPage.news;
  const sky = React.useMemo(
    () =>
      [0, 1, 2].map((row) =>
        Array.from({ length: 140 }, (_, i) => (hash01(row + 3, i) < 0.42 ? GLYPHS[Math.floor(hash01(i, row) * GLYPHS.length)] : " ")).join(""),
      ),
    [],
  );
  return (
    <section aria-label="Announcement" className="lrt-frame py-20 md:py-28">
      <div className="lrt-news">
        <div className="lrt-news-sky" aria-hidden="true">
          {sky.map((line, i) => (
            <span key={i} className="lrt-news-flow" style={{ "--d": `${-i * 7}s` } as React.CSSProperties}>
              {line}
              {line}
            </span>
          ))}
        </div>
        <div className="lrt-news-hatch" aria-hidden="true" />
        <div className="lrt-news-main">
          <p className="lrt-display m-0 text-[clamp(38px,4.6vw,62px)]">
            <span className="lrt-lav">{n.name}</span> <span className="lrt-news-by">{n.by}</span>
            <br />
            {n.rest}
          </p>
          <div className="flex flex-col gap-3 md:items-end">
            <ul className="m-0 flex list-none gap-1 p-0" aria-label="Works with">
              {n.logos.map((name) => (
                <li key={name} className="lrt-mini">
                  <ServiceLogo name={name} size={logoSize(name, 16)} title={name} />
                </li>
              ))}
            </ul>
            <p className="m-0 text-[15px] opacity-80">{n.note}</p>
          </div>
        </div>
        <div className="lrt-news-side">
          <span aria-hidden="true" className="lrt-news-steps" />
          <a href={n.cta.href} className="lrt-btn lrt-btn-white relative gap-1.5">
            {n.cta.label}
            <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ── Built for how you sell: tabs that follow the scroll ─────── */

function Built() {
  const b = launchConfig.routingPage.built;
  const n = b.tabs.length;
  const [open, setOpen] = React.useState(0);
  const [pinned, setPinned] = React.useState(false);
  const wrap = React.useRef<HTMLElement>(null);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [stage, inView] = useInView<HTMLDivElement>();
  React.useEffect(() => {
    // From 1024px the section pins and its tabs follow the scroll; below that they are plain tabs.
    const mq = window.matchMedia("(min-width: 1024px)");
    const onScroll = () => {
      const el = wrap.current;
      if (!el || !mq.matches) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      if (span > 0) setOpen(scrollStep(-r.top / span, n));
    };
    const onMq = () => {
      setPinned(mq.matches);
      onScroll();
    };
    onMq();
    mq.addEventListener("change", onMq);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("scroll", onScroll);
    };
  }, [n]);
  const pick = (i: number) => {
    setOpen(i);
    const el = wrap.current;
    if (!pinned || !el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + (span * (i + 0.5)) / n;
    window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const next = { ArrowDown: open + 1, ArrowUp: open - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + n) % n;
    pick(i);
    tabs.current[i]?.focus({ preventScroll: true });
  };
  const tab = b.tabs[open]!;
  return (
    <section id="product" ref={wrap} className="lrt-built" data-pinned={pinned} style={{ "--n": n } as React.CSSProperties}>
      <div className="lrt-built-pin">
        <div className="lrt-frame">
          <h2 className="lrt-display m-0 text-[clamp(36px,4.2vw,56px)]">
            <TwoTone lines={b.title} />
          </h2>
        </div>
        <div className="lrt-band mt-10 md:mt-14">
          <div className="lrt-frame grid lg:grid-cols-[320px_1fr]">
            <div role="tablist" aria-orientation="vertical" aria-label={b.title.join(" ")} className="lrt-tabs" onKeyDown={onKey}>
              {b.tabs.map((x, i) => (
                <button
                  key={x.label}
                  ref={(el) => void (tabs.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`lrt-tab-${i}`}
                  aria-selected={i === open}
                  aria-controls="lrt-built-panel"
                  tabIndex={i === open ? 0 : -1}
                  className="lrt-tab"
                  onClick={() => pick(i)}
                >
                  <span className="block text-[17px] font-medium">{x.label}</span>
                  <span className="lrt-tab-text lrt-muted text-[14px] leading-[1.45]">{x.text}</span>
                </button>
              ))}
            </div>
            <div ref={stage} id="lrt-built-panel" role="tabpanel" aria-labelledby={`lrt-tab-${open}`} className="lrt-stage">
              <div key={open} className="lrt-enter grid h-full w-full place-items-center">
                {tab.ui === "network" ? <Network /> : tab.ui === "pulse" ? <Pulse /> : <LaunchPanel kind={tab.ui} active={inView} className="w-full max-w-[460px]" />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The HeiGin mark at the centre of a ring of services, over a cloud of glyphs, with signals running inward. */
function Network() {
  const net = launchConfig.routingPage.built.network;
  const nodes = net.logos.map((name, i) => {
    const a = -Math.PI / 2 + (i / net.logos.length) * Math.PI * 2;
    return { name, x: 0.5 + 0.3 * Math.cos(a), y: 0.5 + 0.38 * Math.sin(a) };
  });
  const anchor = nodes[Math.min(3, nodes.length - 1)];
  const canvas = useCanvas(
    (ctx, w, h, t) => {
      const cx = w / 2;
      const cy = h / 2;
      ctx.font = "500 9px 'Geist Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let x = 4; x < w; x += 9) {
        for (let y = 4; y < h; y += 9) {
          const d = Math.hypot((x - cx) / (w * 0.42), (y - cy) / (h * 0.5));
          const ring = Math.max(0, 1 - Math.abs(d - 0.66) / 0.42);
          const r = hash01(Math.round(x), Math.round(y));
          if (r > ring * 0.9) continue;
          ctx.globalAlpha = (0.45 + 0.35 * Math.sin(t * 1.4 + r * 40)) * (0.4 + ring * 0.6);
          if (r < ring * 0.28) {
            ctx.fillStyle = "#4f6ee0";
            ctx.fillText(GLYPHS[Math.floor(r * 97) % GLYPHS.length]!, x, y);
          } else {
            ctx.fillStyle = "#9b978a";
            ctx.fillRect(x, y, 1.2, 1.2);
          }
        }
      }
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = "#a8a496";
      ctx.lineWidth = 1;
      ctx.beginPath();
      nodes.forEach((p, i) => {
        const q = nodes[(i + 1) % nodes.length]!;
        ctx.moveTo(p.x * w, p.y * h);
        ctx.lineTo(q.x * w, q.y * h);
        ctx.moveTo(p.x * w, p.y * h);
        ctx.lineTo(cx, cy);
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
      nodes.forEach((p, i) => {
        const s = (t * 0.32 + hash01(i, 2)) % 1;
        ctx.fillStyle = "#315cda";
        ctx.fillRect(p.x * w + (cx - p.x * w) * s - 2.5, p.y * h + (cy - p.y * h) * s - 2.5, 5, 5);
      });
    },
    { fps: 24 },
  );
  return (
    <div className="relative h-[clamp(320px,34vw,440px)] w-full" aria-label={`Connects ${net.logos.join(", ")} and more`} role="img">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      {nodes.map((p) => (
        <span key={p.name} className="lrt-tile lrt-tile-sm" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}>
          <ServiceLogo name={p.name} size={logoSize(p.name, 20)} />
        </span>
      ))}
      <span className="lrt-tile lrt-tile-hub" style={{ left: "50%", top: "50%" }}>
        <BrandMark size={30} />
      </span>
      {anchor && (
        <span className="lrt-more" style={{ left: `${anchor.x * 100 + 7}%`, top: `${anchor.y * 100 + 9}%` }}>
        {net.more}
      </span>
      )}
    </div>
  );
}

/** First-reply volume as columns of pixels drifting left, under a dashed target line. */
function Pulse() {
  const p = launchConfig.routingPage.built.pulse;
  const canvas = useCanvas(
    (ctx, w, h, t) => {
      const cell = 6;
      const step = 8;
      const rows = Math.floor((h * 0.72) / step);
      const base = h - 18;
      const cols = Math.floor(w / step);
      const drift = Math.floor(t * 3);
      const tops: number[] = [];
      for (let c = 0; c < cols; c++) {
        const g = c + drift;
        const v = 0.5 + 0.2 * Math.sin(g * 0.33) + 0.12 * Math.sin(g * 0.91 + 1) + 0.12 * (hash01(g, 4) - 0.5);
        const top = Math.round(rows * Math.min(0.94, Math.max(0.15, v)));
        tops.push(top);
        for (let r = 0; r < top; r++) {
          const a = hash01(g, r);
          if (a < 0.15) continue;
          ctx.globalAlpha = (0.25 + 0.7 * a) * (r > top - 3 ? 0.55 : 1);
          ctx.fillStyle = r < top * 0.5 ? "#c9a7ef" : "#dcc4f5";
          ctx.fillRect(c * step, base - r * step, cell, cell);
        }
      }
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = "#6f6c60";
      ctx.lineWidth = 1;
      ctx.beginPath();
      tops.forEach((top, c) => (c ? ctx.lineTo(c * step + 3, base - top * step - 6) : ctx.moveTo(3, base - top * step - 6)));
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fefcfb";
      ctx.strokeStyle = "#6f6c60";
      tops.forEach((top, c) => {
        if ((c + drift) % 6) return;
        ctx.fillRect(c * step, base - top * step - 9, 6, 6);
        ctx.strokeRect(c * step + 0.5, base - top * step - 8.5, 5, 5);
      });
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = "#302e23";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.14);
      ctx.lineTo(w, h * 0.14);
      ctx.stroke();
      ctx.setLineDash([]);
    },
    { fps: 12 },
  );
  return (
    <div className="relative h-[clamp(300px,30vw,400px)] w-full">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <span className="lrt-target">{p.target}</span>
      <p className="lrt-callout m-0">
        <span className="block text-[11px] uppercase tracking-[0.06em] opacity-70">{p.label}</span>
        <span className="lrt-display block text-[34px]">{p.value}</span>
      </p>
    </div>
  );
}

/* ── Routing: leads scored against a bar, routed to agents ───── */

const TONES = ["#5b78e6", "#9b7fe0", "#c8a23d", "#c77fc0"];

function Routing() {
  const r = launchConfig.routingPage.routing;
  const [ref, inView] = useInView<HTMLDivElement>(true);
  let k = 0;
  const rows = r.leads.map((lead) => ({ ...lead, tone: lead.route && lead.score >= r.bar ? TONES[k++ % TONES.length]! : undefined }));
  const canvas = useCanvas((ctx, w, h, t) => {
    const tx = w - 8;
    const ty = h / 2;
    ctx.font = MONO;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const n = 13;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      drawStream(ctx, { sx: -30, sy: -0.25 * h + 1.5 * h * f, tx, ty: ty + (f - 0.5) * 18, color: i % 4 ? "#8e8a76" : "#a99be6", seed: i + 300 }, t, { gap: 16, speed: 3, track: false });
    }
    ctx.font = "400 11px 'Geist Mono', ui-monospace, monospace";
    r.words.forEach((word, i) => {
      const u = (t * 0.05 + i / r.words.length) % 1;
      const f = hash01(i, 11);
      const sy = -0.1 * h + 1.2 * h * f;
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.55;
      ctx.fillStyle = "#b9b4a0";
      ctx.fillText(word, -30 + (tx + 30) * u * 0.8, sy + (ty - sy) * u * 0.8);
    });
    ctx.globalAlpha = 1;
  });
  return (
    <section className="lrt-dark py-24 md:py-32" aria-labelledby="lrt-routing">
      <div className="lrt-frame grid gap-8 md:grid-cols-[1fr_380px] md:items-start">
        <h2 id="lrt-routing" className="lrt-display m-0 text-[clamp(36px,4.2vw,56px)]">
          <TwoTone lines={r.title} tone="lrt-lav" />
        </h2>
        <div>
          <p className="lrt-dim m-0 text-[16px] leading-[1.5]">{r.text}</p>
          <a href={r.link.href} className="lrt-under mt-6 inline-block text-[14px]">
            {r.link.label}
          </a>
        </div>
      </div>
      <div ref={ref} className="lrt-route mt-16 md:mt-24" data-run={inView}>
        <div className="lrt-route-stream relative max-lg:hidden">
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
          <span className="lrt-route-label">{r.stream}</span>
        </div>
        <div className="lrt-score">
          <p className="lrt-score-head m-0">
            <span><Rich text={r.card} /></span>
          </p>
          <div className="relative">
            <div className="lrt-score-grid lrt-score-bar" aria-hidden="true">
              <span />
              <span className="relative">
                <i style={{ left: `${r.bar * 100}%` }} />
                <b style={{ left: `${r.bar * 100}%` }}>Bar {r.bar.toFixed(2)}</b>
              </span>
              <span />
            </div>
            <ol className="m-0 list-none p-0">
              {rows.map((lead, i) => (
                <li
                  key={lead.name}
                  className="lrt-score-grid lrt-score-row"
                  data-pass={!!lead.tone}
                  style={{ "--tone": lead.tone ?? "#b5b1a3", "--v": lead.score, "--i": i } as React.CSSProperties}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={lead.name} size="sm" tinted />
                    <span className="truncate text-[14px] font-medium">{lead.name}</span>
                    <ChannelMark channel={lead.channel} display="icon" />
                  </span>
                  <span className="lrt-track" aria-hidden="true">
                    <span />
                  </span>
                  <span className="flex items-center justify-end gap-1.5 text-[14px] tabular-nums">
                    {lead.score.toFixed(2)}
                    {lead.tone ? <Check size={15} aria-hidden="true" className="lrt-ok" /> : <X size={14} aria-hidden="true" className="lrt-faint" />}
                    <span className="sr-only">{lead.tone ? `, routed to ${lead.route!.agent}` : ", below the bar"}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <ol className="lrt-routes list-none" aria-label="Where routed leads go">
          {rows.map((lead, i) =>
            lead.tone ? (
              <li key={lead.name} className="lrt-routes-item" style={{ "--tone": lead.tone, "--i": i } as React.CSSProperties}>
                <span className="lrt-routes-wire" aria-hidden="true" />
                <span className="flex flex-col items-start gap-1">
                  <span className="lrt-tag">{lead.route!.task}</span>
                  <span className="lrt-display text-[clamp(20px,1.8vw,24px)] font-normal">{lead.route!.agent}</span>
                </span>
              </li>
            ) : (
              <li key={lead.name} className="lrt-routes-gap" aria-hidden="true" />
            ),
          )}
        </ol>
      </div>
    </section>
  );
}

/* ── Capacity: conversation volume and the capacity line ─────── */

const AREA_STOPS = [
  [0, "#e8b9ef"],
  [0.22, "#f1a8b9"],
  [0.46, "#e8c27c"],
  [1, "#c99b3e"],
] as const;
const SAMPLES = 240;

function Capacity() {
  const k = launchConfig.routingPage.capacity;
  const steps = k.milestones.map((m) => m.at);
  const key = steps.join();
  const curves = React.useMemo(() => capacityCurves(SAMPLES, key.split(",").map(Number)), [key]);
  const at = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * (SAMPLES - 1));
  const [ref, inView] = useInView<HTMLDivElement>(true);
  const canvas = useCanvas((ctx, w, h, t) => {
    const cell = 9;
    const step = 11;
    const cols = Math.ceil(w / step);
    const rows = Math.ceil(h / step);
    const p = Math.min(1, t / 1.8);
    const shown = cols * (1 - (1 - p) ** 3);
    for (let c = 0; c < shown; c++) {
      const x = c / Math.max(1, cols - 1);
      const top = Math.floor((1 - curves.traffic[at(x)]!) * rows);
      ctx.fillStyle = mixStops(AREA_STOPS, x);
      for (let r = top; r < rows; r++) {
        const a = hash01(c, r);
        if (a < 0.12) continue;
        const edge = r - top < 3 ? 0.45 : 1;
        const fade = r > rows * 0.84 ? Math.max(0, (rows - r) / (rows * 0.16)) : 1;
        ctx.globalAlpha = (0.2 + 0.75 * a) * edge * fade;
        ctx.fillRect(c * step, r * step, cell, cell);
      }
    }
    ctx.globalAlpha = 1;
    return p >= 1 ? "done" : undefined;
  });
  const line = curves.capacity.map((v, i) => `${i ? "L" : "M"}${((i / (SAMPLES - 1)) * 1000).toFixed(1)} ${((1 - v) * 400).toFixed(1)}`).join("");
  return (
    <section className="pt-24 md:pt-32" aria-labelledby="lrt-capacity">
      <div className="lrt-frame">
        <h2 id="lrt-capacity" className="lrt-display m-0 text-[clamp(36px,4.2vw,56px)]">
          <TwoTone lines={k.title} />
        </h2>
        <ul className="lrt-muted m-0 mt-8 flex list-none flex-wrap gap-x-8 gap-y-2 p-0 text-[15px]">
          <li className="flex items-center gap-2.5">
            <span aria-hidden="true" className="lrt-key-line" />
            {k.legend.line}
          </li>
          <li className="flex items-center gap-2.5">
            <span aria-hidden="true" className="lrt-key-area" />
            {k.legend.area}
          </li>
        </ul>
      </div>
      <div ref={ref} className="lrt-chart" data-run={inView}>
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full max-md:relative" />
        <svg aria-hidden="true" viewBox="0 0 1000 400" preserveAspectRatio="none" className="lrt-chart-svg absolute inset-0 h-full w-full overflow-visible max-md:relative">
          <path d={line} pathLength={1} className="lrt-chart-line" />
        </svg>
        <ol className="lrt-miles list-none">
          {k.milestones.map((m, i) => (
            <li
              key={m.tag}
              className="lrt-mile"
              style={{ "--x": m.at, "--y": 1 - curves.capacity[at(m.at)]!, "--d": `${700 + i * 250}ms`, "--tone": ["#ecd2f2", "#ddd3f7", "#f3e2b0"][i % 3] } as React.CSSProperties}
            >
              <span className="lrt-tag">{m.tag}</span>
              <span className="lrt-mile-text">{m.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Closing call to action ──────────────────────────────────── */

const FINAL_INK = ["#a99be6", "#c8a95a", "#8e8a76"];
function bezier(p: readonly number[], s: number) {
  const u = 1 - s;
  return [0, 1].map((k) => u * u * u * p[k]! + 3 * u * u * s * p[2 + k]! + 3 * u * s * s * p[4 + k]! + s * s * s * p[6 + k]!);
}

function Final() {
  const c = launchConfig.routingPage;
  const canvas = useCanvas((ctx, w, h, t) => {
    const n = 12;
    const reach = w < 768 ? 0.2 : 0.3;
    for (const side of [0, 1]) {
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1);
        const x0 = side ? w : 0;
        const x1 = side ? w * (1 - reach) : w * reach;
        const y0 = h * (-0.1 + 1.2 * f);
        const y1 = h * 0.5 + (f - 0.5) * h * 0.18;
        const mid = x0 + (x1 - x0) * 0.55;
        const pts = [x0, y0, mid, y0, mid, y1, x1, y1];
        ctx.strokeStyle = FINAL_INK[i % 3]!;
        ctx.fillStyle = FINAL_INK[i % 3]!;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        ctx.setLineDash(i % 3 === 1 ? [1.5, 5] : []);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(pts[2]!, pts[3]!, pts[4]!, pts[5]!, x1, y1);
        ctx.stroke();
        const [dx, dy] = bezier(pts, (t * 0.12 + hash01(i, side + 9)) % 1);
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(dx!, dy!, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  });
  return (
    <section className="lrt-frame py-24 md:py-32" aria-labelledby="lrt-final">
      <div className="lrt-final relative isolate overflow-hidden">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full" />
        <h2 id="lrt-final" className="lrt-display m-0 text-[clamp(34px,4vw,54px)]">
          <TwoTone lines={c.final.title} tone="lrt-lav" />
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <a href={c.demo.href} className="lrt-btn lrt-btn-blue h-12 px-7 text-[15px]">
            {c.demo.label}
          </a>
          <a href={c.start.href} className="lrt-under text-[15px] font-medium">
            {c.start.label}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ── Questions ───────────────────────────────────────────────── */

function Questions() {
  const f = launchConfig.routingPage.faq;
  return (
    <section className="lrt-frame grid gap-12 pb-28 lg:grid-cols-[400px_1fr] lg:gap-20" aria-labelledby="lrt-faq">
      <div className="flex flex-col justify-between gap-10">
        <h2 id="lrt-faq" className="lrt-display m-0 text-[clamp(36px,4.2vw,56px)]">
          <TwoTone lines={f.title} />
        </h2>
        <aside className="lrt-ask max-w-[340px]">
          <h3 className="m-0 text-[18px] font-medium">{f.aside.title}</h3>
          <p className="lrt-muted m-0 mt-2 text-[14px] leading-[1.5]">{f.aside.text}</p>
          <a href={f.aside.cta.href} className="lrt-btn lrt-btn-blue mt-5 gap-2">
            <ArrowRight size={14} aria-hidden="true" />
            {f.aside.cta.label}
          </a>
        </aside>
      </div>
      <div>
        {f.items.map((item, i) => (
          <details key={item.q} name="lrt-faq" open={i === 0} className="lrt-faq">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-7 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
              {item.q}
              <Plus size={16} aria-hidden="true" className="lrt-faq-plus shrink-0" />
              <Minus size={16} aria-hidden="true" className="lrt-faq-minus shrink-0" />
            </summary>
            <p className="lrt-muted m-0 max-w-[680px] pb-8 text-[15px] leading-[1.55]">{item.a}</p>
          </details>
        ))}
        <a href={f.more.href} className="lrt-blue mt-8 inline-flex items-center gap-1.5 text-[14px] font-medium">
          {f.more.label}
          <ArrowRight size={14} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

/* ── Footer ──────────────────────────────────────────────────── */

const SKY_STOPS = [
  [0, "#a9c2f6"],
  [0.35, "#c3b4f3"],
  [0.7, "#e6b8df"],
  [1, "#f3d5a2"],
] as const;

function Footer() {
  const c = launchConfig.routingPage;
  const canvas = useCanvas(
    (ctx, w, h) => {
      const step = 17;
      for (let x = 0; x < w; x += step) {
        const fx = x / w;
        ctx.fillStyle = mixStops(SKY_STOPS, fx);
        for (let y = 0; y < h; y += step) {
          const fy = y / h;
          const a = hash01(Math.round(x / step), Math.round(y / step) + 50);
          const band = Math.max(0, 1 - Math.abs(fy - 0.55) / 0.5);
          if (a > band * 0.9) continue;
          ctx.globalAlpha = (0.25 + 0.6 * a) * band;
          ctx.fillRect(x, y, 10, 10);
        }
      }
      ctx.globalAlpha = 1;
    },
    { animate: false },
  );
  return (
    <footer className="lrt-foot relative isolate overflow-hidden">
      <canvas ref={canvas} aria-hidden="true" className="lrt-foot-px absolute inset-0 -z-10 h-full w-full" />
      <div className="lrt-frame grid gap-12 pt-24 md:grid-cols-[1fr_auto]">
        <div>
          <p className="lrt-display m-0 text-[clamp(40px,5vw,72px)]">
            {c.footer.title[0]}
            <br />
            {c.footer.title[1]}
          </p>
          <a href={c.start.href} className="lrt-btn lrt-btn-blue mt-8 h-12 gap-6 px-5 text-[15px]">
            {c.start.label}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <nav aria-label="Footer" className="grid gap-10 sm:grid-cols-2 sm:gap-16">
          {c.footer.columns.map((col) => (
            <div key={col.label}>
              <h3 className="lrt-mono m-0 mb-4 text-[12px] uppercase tracking-[0.08em]">{col.label}</h3>
              <ul className="m-0 grid list-none gap-2 p-0">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="lrt-foot-link">
                      {l.label}
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <p aria-hidden="true" className="lrt-word lrt-frame">
        <BrandMark tile={false} style={{ width: "0.78em", height: "0.78em" }} />
        {launchConfig.brand.name}
      </p>
      <p className="lrt-frame pb-8 text-[13px]">&copy; {c.footer.legal}</p>
    </footer>
  );
}
