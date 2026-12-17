"use client";

import * as React from "react";
import { Check, FileText, History, MessageCircle, PenLine, ShieldCheck, Sparkles } from "lucide-react";
import { motionConfig } from "@/lib/motion-config";
import { cn, prefersReducedMotion } from "@/lib/motion-utils";

const STEPS = ["draft", "review", "negotiate", "sign", "track"] as const;
type Step = (typeof STEPS)[number];
const EXIT_MS = 420;

/** How many of the given moments (ms after mount) have passed. All of them under reduced motion. */
function useBeats(times: number[]) {
  const [beat, setBeat] = React.useState(() => (prefersReducedMotion() ? times.length : 0));
  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    const ids = times.map((t, i) => setTimeout(() => setBeat((b) => Math.max(b, i + 1)), t));
    return () => ids.forEach(clearTimeout);
    // The moments are fixed for the life of a card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return beat;
}

/** The first `n` characters of `text`, n growing one per `speed` ms from `start`. */
function useTyped(text: string, start: number, speed = 38) {
  const [n, setN] = React.useState(() => (prefersReducedMotion() ? text.length : 0));
  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(() => {
      id = setInterval(() => setN((k) => (k >= text.length ? (clearInterval(id), k) : k + 1)), speed);
    }, start);
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, [text, start, speed]);
  return text.slice(0, n);
}

/** Counts from `from` to `to` over `ms` once `on` turns true. */
function useCount(from: number, to: number, on: boolean, ms = 1400) {
  const [v, setV] = React.useState(from);
  React.useEffect(() => {
    if (!on) return;
    if (prefersReducedMotion()) return setV(to);
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to, on, ms]);
  return v;
}

const TONES = {
  blue: "bg-[#e8f0fe] text-[#2563eb]",
  amber: "bg-[#fdf0dc] text-[#b45309]",
  violet: "bg-[#efe9fd] text-[#6d4ee6]",
  green: "bg-[#e3f5ea] text-[#15803d]",
  grey: "bg-[#f2f2f2] text-[#404040]",
} as const;

function Pill({ tone, dot, children }: { tone: keyof typeof TONES; dot?: boolean; children: React.ReactNode }) {
  return (
    <span className={cn("lc-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium leading-none", TONES[tone])}>
      {dot && <span className="size-[5px] rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

function Header({ icon: Icon, tone, title, meta, pill }: { icon: typeof FileText; tone: keyof typeof TONES; title: string; meta: string; pill: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-[9px]", TONES[tone])}>
        <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14.5px] leading-tight text-[var(--hg-color-ink)]">{title}</div>
        <div className="mt-0.5 truncate text-[12px] text-[var(--hg-color-muted)]">{meta}</div>
      </div>
      {pill}
    </div>
  );
}

function DraftCard() {
  const c = motionConfig.lifecycle.draft;
  const typed = useTyped(c.prompt, 350);
  const done = typed.length === c.prompt.length;
  const beat = useBeats(c.clauses.map((_, i) => 350 + c.prompt.length * 38 + 350 + i * 420));
  return (
    <>
      <Header icon={FileText} tone="blue" title={c.title} meta={c.meta} pill={<Pill tone="blue" dot>{c.status}</Pill>} />
      <div className="mt-4 flex h-9 items-center gap-2 rounded-[10px] bg-[#f4f4f5] px-3 text-[12.5px] text-[var(--hg-color-ink)]">
        <Sparkles className="size-3.5 shrink-0 text-[#2563eb]" strokeWidth={1.8} aria-hidden="true" />
        <span className="truncate">{typed}</span>
        {!done && <span className="lc-caret h-3.5 w-px bg-[var(--hg-color-ink)]" aria-hidden="true" />}
      </div>
      <ul className="mt-2">
        {c.clauses.map((clause, i) => (
          <li key={clause.name} className="relative flex h-[38px] items-center gap-2.5 border-b border-[#f0f0f0] text-[12.5px] last:border-0">
            <span className={cn("lc-row flex flex-1 items-center gap-2.5", i < beat && "is-on")}>
              <span className="grid size-3.5 place-items-center rounded-full bg-[#22c55e] text-white">
                <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
              </span>
              <span className="flex-1 text-[var(--hg-color-ink)]">{clause.name}</span>
              <span className="text-[11.5px] text-[var(--hg-color-muted)]">{clause.note}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function ReviewCard() {
  const c = motionConfig.lifecycle.review;
  // highlight, flag opens, accept pressed, fix lands, flag closes
  const beat = useBeats([350, 1250, 2700, 2900, 3900]);
  const fixed = beat >= 4;
  const fix = useTyped(c.fix, 2950, 30);
  return (
    <>
      <Header
        icon={ShieldCheck}
        tone="amber"
        title={c.title}
        meta={c.meta}
        pill={fixed ? <Pill tone="green">{c.resolved}</Pill> : <Pill tone="amber">{c.status}</Pill>}
      />
      <p className="mt-4 text-[13.5px] leading-[1.7] text-[var(--hg-color-ink)]">
        {c.before}{" "}
        <mark className={cn("lc-mark", beat >= 1 && "is-on", fixed && "is-struck")}>{c.risky}</mark>
        {fixed && (
          <>
            {" "}
            <span className="lc-fix">{fix}</span>
          </>
        )}
        {c.after}
      </p>
      <div className={cn("lc-flag", beat >= 2 && beat < 5 && "is-open")}>
        <div className="min-h-0 overflow-hidden">
          <div className="mt-3 rounded-[12px] bg-[#f6f6f7] p-3.5">
            <div className="text-[12.5px] text-[var(--hg-color-ink)]">{c.flag.title}</div>
            <div className="mt-0.5 text-[11.5px] text-[var(--hg-color-muted)]">{c.flag.text}</div>
            <div className="mt-3 flex gap-1.5">
              <span className={cn("lc-btn rounded-full bg-[#1f1f1f] px-3 py-1.5 text-[11.5px] text-white", beat >= 3 && "is-pressed")}>{c.flag.accept}</span>
              <span className="rounded-full bg-white px-3 py-1.5 text-[11.5px] text-[var(--hg-color-ink)] shadow-[0_0_0_1px_#ebebeb]">{c.flag.ignore}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function NegotiateCard() {
  const c = motionConfig.lifecycle.negotiate;
  const beat = useBeats([300, 1300, 2400, 3300]);
  return (
    <>
      <Header
        icon={MessageCircle}
        tone="violet"
        title={c.title}
        meta={c.meta}
        pill={beat >= 4 ? <Pill tone="green" dot>{c.agreed}</Pill> : <Pill tone="violet" dot>{c.status}</Pill>}
      />
      <div className="mt-4 flex flex-col gap-2">
        {c.messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              "lc-bubble max-w-[82%] rounded-[14px] px-3 py-2 text-[12.5px] leading-snug",
              m.from === "us" ? "self-end bg-[#2563eb] text-white" : "self-start bg-[#f1f1f3] text-[var(--hg-color-ink)]",
              i < beat && "is-on",
            )}
          >
            {m.text}
          </div>
        ))}
        <div className={cn("lc-bubble mt-1 flex items-center gap-2 rounded-[10px] bg-[#e7f6ec] px-3 py-2 text-[12px] text-[#15803d]", beat >= 4 && "is-on")}>
          <Check className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
          {c.outcome}
        </div>
      </div>
    </>
  );
}

const SIGNATURES = [
  "M3 34 C7 22 9 8 12 9 C15 10 13 30 15 33 C17 22 21 10 24 11 C27 12 25 30 28 31 C31 24 35 14 38 16 C41 18 39 28 43 28 C48 28 52 20 57 20 C61 20 60 26 64 26 C70 26 76 20 84 18 M2 40 C30 37 62 36 92 33",
  "M14 12 C24 9 36 7 44 9 M30 9 C29 22 26 33 19 37 C13 40 9 36 13 31 M38 32 C40 24 43 21 45 29 C47 22 51 19 53 28 C56 21 60 19 62 27 C64 22 68 19 72 23 C74 25 75 28 76 30",
];

function SignCard() {
  const c = motionConfig.lifecycle.sign;
  // first signature starts, lands, second starts, lands
  const beat = useBeats([500, 1500, 2300, 3300]);
  const signed = (beat >= 2 ? 1 : 0) + (beat >= 4 ? 1 : 0);
  const progress = c.progress.replace("{n}", String(signed)).replace("{total}", String(c.signers.length));
  return (
    <>
      <Header icon={PenLine} tone="green" title={c.title} meta={c.meta} pill={<Pill tone={signed === 2 ? "green" : "grey"}>{progress}</Pill>} />
      <p className="mt-4 text-[12.5px] leading-[1.65] text-[var(--hg-color-muted)]">{c.body}</p>
      <div className="mt-5 grid grid-cols-2 gap-5">
        {c.signers.map((s, i) => {
          const drawing = beat >= i * 2 + 1;
          const done = beat >= i * 2 + 2;
          return (
            <div key={s.name}>
              <div className="relative h-11 border-b border-[#e5e5e5]">
                <svg className={cn("lc-sig absolute bottom-1 left-0 h-[42px] w-[96px]", drawing && "is-on")} viewBox="0 0 96 44" aria-hidden="true">
                  <path d={SIGNATURES[i % SIGNATURES.length]} pathLength={1} />
                </svg>
                <span className={cn("lc-tag absolute bottom-2 left-0 rounded-[5px] bg-[#fdf3c4] px-1.5 py-0.5 text-[10.5px] text-[#854d0e]", drawing && "is-gone")}>
                  {c.signHere}
                </span>
              </div>
              <div className="mt-2 text-[12.5px] text-[var(--hg-color-ink)]">{s.name}</div>
              <div className={cn("text-[11.5px] transition-colors duration-300", done ? "text-[#15803d]" : "text-[var(--hg-color-muted)]")}>
                {done ? c.signedAt[i] : s.org}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Ring({ label, value, color, on }: { label: string; value: number; color: string; on: boolean }) {
  const v = useCount(Math.round(value * 0.45), value, on);
  const r = 26;
  const len = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative grid size-[64px] place-items-center">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r={r} fill="none" stroke="#f0f0f0" strokeWidth="4" />
          <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(len * v) / 100} ${len}`} />
        </svg>
        <span className="text-[17px] tabular-nums text-[var(--hg-color-ink)]">{v}</span>
      </div>
      <span className="text-[11.5px] text-[var(--hg-color-muted)]">{label}</span>
    </div>
  );
}

function TrackCard() {
  const c = motionConfig.lifecycle.track;
  const beat = useBeats([350, 650, 950, 2400]);
  return (
    <>
      <Header icon={History} tone="amber" title={c.title} meta={c.meta} pill={<Pill tone="green" dot>{c.status}</Pill>} />
      <div className="mt-5 grid grid-cols-3">
        {c.rings.map((ring, i) => (
          <div key={ring.label} className={cn("lc-row", i < beat && "is-on")}>
            <Ring {...ring} on={i < beat} />
          </div>
        ))}
      </div>
      <div className={cn("lc-row mt-5 flex items-center gap-2 border-t border-[#f0f0f0] pt-3 text-[12px] text-[var(--hg-color-muted)]", beat >= 4 && "is-on")}>
        <span className="size-1.5 rounded-full bg-[#f59e0b]" aria-hidden="true" />
        {c.next}
      </div>
    </>
  );
}

const CARDS: Record<Step, () => React.ReactElement> = {
  draft: DraftCard,
  review: ReviewCard,
  negotiate: NegotiateCard,
  sign: SignCard,
  track: TrackCard,
};

/**
 * Contract lifecycle: an accordion of steps beside a pastel panel whose colours shift with the step.
 * Each step's card plays out what the step does. Steps advance on their own while the section is in
 * view; picking one restarts the clock.
 */
export function MotionContractLifecycle({ className }: { className?: string }) {
  const cfg = motionConfig.lifecycle;
  const root = React.useRef<HTMLElement>(null);
  const id = React.useId();
  const [active, setActive] = React.useState(0);
  const [run, setRun] = React.useState(0);
  const [leaving, setLeaving] = React.useState<{ step: number; run: number } | null>(null);
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const open = React.useCallback(
    (i: number) => {
      if (i === active) return;
      setLeaving({ step: active, run });
      setActive(i);
      setRun((r) => r + 1);
    },
    [active, run],
  );

  React.useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setLeaving(null), EXIT_MS);
    return () => clearTimeout(t);
  }, [leaving]);

  // Restart the card when the section comes into view, so its story is seen from the start.
  const [seen, setSeen] = React.useState(false);
  if (inView && !seen) {
    setSeen(true);
    setRun((r) => r + 1);
  }

  React.useEffect(() => {
    if (!inView || !cfg.interval || prefersReducedMotion()) return;
    const t = setTimeout(() => open((active + 1) % STEPS.length), cfg.interval * 1000);
    return () => clearTimeout(t);
  }, [inView, active, run, cfg.interval, open]);

  const Card = CARDS[STEPS[active]!];
  const Leaving = leaving ? CARDS[STEPS[leaving.step]!] : null;

  return (
    <section ref={root} className={cn("lc px-[var(--mo-margin)] py-[clamp(64px,9vw,128px)]", className)}>
      <div className="mx-auto grid max-w-[1180px] items-center gap-[clamp(40px,6vw,88px)] lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
        <div>
          <h2 className="max-w-[440px] text-[clamp(30px,3.3vw,44px)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--hg-color-ink)]">{cfg.title}</h2>
          <p className="mt-3 max-w-[400px] text-[15px] leading-[1.5] text-[var(--hg-color-muted)]">{cfg.text}</p>
          <div className="mt-[clamp(40px,6vw,88px)] max-w-[420px]">
            {STEPS.map((step, i) => {
              const s = cfg[step];
              const on = i === active;
              return (
                <div key={step}>
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={`${id}-t${i}`}
                      aria-expanded={on}
                      aria-controls={`${id}-p${i}`}
                      onClick={() => open(i)}
                      className={cn(
                        "lc-trigger flex w-full items-center justify-between py-[13px] text-left text-[16px] transition-colors duration-300",
                        on ? "text-[var(--hg-color-ink)]" : "text-[var(--hg-color-muted)] hover:text-[var(--hg-color-ink)]",
                      )}
                    >
                      {s.label}
                      <span className={cn("lc-plus", on && "is-open")} aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={`${id}-p${i}`} role="region" aria-labelledby={`${id}-t${i}`} className={cn("lc-body", on && "is-open")} inert={!on}>
                    <div className="min-h-0 overflow-hidden">
                      <p className="pb-4 pr-8 text-[14px] leading-[1.6] text-[var(--hg-color-muted)]">{s.text}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lc-panel relative aspect-[5/4] overflow-hidden rounded-[clamp(20px,2.4vw,30px)] bg-[#eef0f3]" aria-hidden="true">
          {STEPS.map((step, i) => (
            <div key={step} className={cn("lc-wash absolute inset-0", `lc-wash-${step}`, i === active && "is-on")} />
          ))}
          <div className="absolute inset-0 grid place-items-center p-6">
            <div className="relative w-[min(372px,86%)]">
              {Leaving && leaving && (
                <div key={`l${leaving.run}`} className="lc-card is-leaving absolute inset-x-0 top-0">
                  <Leaving />
                </div>
              )}
              <div key={run} className="lc-card relative">
                <Card />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
