"use client";

import * as React from "react";
import {
  BarChart3,
  CalendarCheck,
  Check,
  ChevronLeft,
  Dumbbell,
  Flag,
  Medal,
  Search,
  Share,
  Timer,
  Trophy,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@heigin/ui";
import { sportConfig } from "@/lib/sport-config";
import { cn, letterPoses, poseTransform } from "@/lib/sport-utils";

export const SPORT_ICONS: Record<string, LucideIcon> = {
  user: User,
  users: Users,
  calendar: CalendarCheck,
  trophy: Trophy,
  share: Share,
  chart: BarChart3,
  timer: Timer,
  flag: Flag,
  medal: Medal,
  search: Search,
  dumbbell: Dumbbell,
};

export function SportIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SPORT_ICONS[name] ?? Trophy;
  return <Icon className={className} aria-hidden="true" />;
}

/**
 * The warped wordmark: one heavy condensed letter each, tilted, sheared and stretched from a seed.
 * `amount` 0 is straight, 1 the brand's warp, 2 wild. `letterStyle` lets a section move single letters.
 */
export function Wordmark({
  name = sportConfig.brand.name,
  seed = sportConfig.brand.seed,
  amount = 1,
  boxes = false,
  className,
  letterStyle,
}: {
  name?: string;
  seed?: number;
  amount?: number;
  boxes?: boolean;
  className?: string;
  letterStyle?: (index: number, count: number) => React.CSSProperties | undefined;
}) {
  const letters = name.toUpperCase().split("");
  const poses = React.useMemo(() => letterPoses(letters.length, seed), [letters.length, seed]);
  return (
    <span
      className={cn("sp-wordmark", boxes && "sp-wordmark-boxes", className)}
      style={{ "--n": letters.length } as React.CSSProperties}
      role="img"
      aria-label={name}
    >
      {letters.map((ch, i) => (
        <span key={i} className="sp-letter" style={letterStyle?.(i, letters.length)} aria-hidden="true">
          <span className="sp-letter-in" style={{ transform: poseTransform(poses[i]!, amount) }}>
            {ch}
          </span>
        </span>
      ))}
    </span>
  );
}

/** A phone: rounded body, a dark screen and a small island. Pass the screen as children. */
export function Phone({ children, className, tone = "orange" }: { children: React.ReactNode; className?: string; tone?: "orange" | "graphite" }) {
  return (
    <div className={cn("sp-phone", tone === "graphite" && "sp-phone-graphite", className)}>
      <div className="sp-phone-screen">
        <div className="sp-phone-bar" aria-hidden="true">
          <span>9:41</span>
          <span className="sp-phone-island" />
          <span className="sp-phone-status">
            <i />
            <i />
            <i />
          </span>
        </div>
        {children}
        <span className="sp-phone-home" aria-hidden="true" />
      </div>
    </div>
  );
}

export function ProfileScreen() {
  const p = sportConfig.profile;
  const max = Math.max(...p.table.points);
  const pts = p.table.points.map((v, i) => [(i / (p.table.points.length - 1)) * 100, (v / (max + 1)) * 40 + 4] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <div className="sp-screen">
      <div className="flex items-center justify-between">
        <span className="sp-round" aria-hidden="true">
          <ChevronLeft className="size-[1.1em]" />
        </span>
        <span className="sp-round" aria-hidden="true">
          <Share className="size-[0.9em]" />
        </span>
      </div>
      <div className="mt-[-0.6em] flex flex-col items-center text-center">
        <span className="sp-avatar-ring">
          <Avatar name={p.name} src={p.photo || undefined} size="lg" tinted />
        </span>
        <div className="sp-display mt-[0.45em] text-[1.7em] leading-none">{p.name.toUpperCase()}</div>
        <div className="mt-[0.25em] text-[0.72em] text-white/50">{p.meta}</div>
      </div>
      <div className="mt-[0.8em] flex gap-[0.35em] overflow-hidden">
        {p.groups.map((g, i) => (
          <span key={g} className={cn("sp-chip", i === 0 && "sp-chip-on")}>
            {g}
          </span>
        ))}
      </div>
      <div className="sp-card mt-[0.6em] grid grid-cols-3 text-center">
        {p.stats.map((s) => (
          <div key={s.label}>
            <div className="text-[0.58em] uppercase tracking-wider text-white/50">{s.label}</div>
            <div className="sp-display text-[1.45em] leading-[1.15]">
              {s.value}
              {s.of && <small className="text-[0.5em] text-white/50">/{s.of}</small>}
            </div>
          </div>
        ))}
      </div>
      <div className="sp-card mt-[0.5em]">
        <div className="flex justify-between text-[0.72em]">
          <span>Last 5 games</span>
          <span className="text-[var(--sp-accent)]">{p.streak}</span>
        </div>
        <div className="mt-[0.6em] flex justify-around">
          {p.form.map((f, i) => (
            <span key={i} className={cn("sp-form", f === "W" && "sp-form-w")}>
              {f}
            </span>
          ))}
        </div>
      </div>
      <div className="sp-card sp-card-glow mt-[0.5em]">
        <div className="flex justify-between text-[0.72em]">
          <span>{p.table.title}</span>
          <span className="text-white/50">{p.table.note}</span>
        </div>
        <svg viewBox="0 0 100 48" className="mt-[0.4em] w-full" aria-hidden="true">
          <path d={line} fill="none" stroke="var(--sp-accent)" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r="1.8" fill="var(--sp-accent)" />
        </svg>
      </div>
    </div>
  );
}

export function GroupScreen() {
  const g = sportConfig.group;
  return (
    <div className="sp-screen">
      <div className="flex items-center justify-between">
        <span className="sp-display text-[0.95em]">{g.name.toUpperCase()}</span>
        <span className="sp-round" aria-hidden="true">
          <Flag className="size-[0.8em]" />
        </span>
      </div>
      <div className="sp-card mt-[0.7em] text-center">
        <div className="text-[0.55em] uppercase tracking-wider text-white/50">{g.next.label}</div>
        <div className="mt-[0.15em] text-[0.95em]">{g.next.date}</div>
        <div className="text-[0.6em] text-white/50">{g.next.meta}</div>
        <div className="mt-[0.6em] flex items-center justify-between">
          <span className="flex">
            {g.people.slice(0, 5).map((pp) => (
              <span key={pp.name} className="-ml-[0.3em] first:ml-0 rounded-full ring-2 ring-[#151515]">
                <Avatar name={pp.name} src={pp.photo || undefined} size="xs" tinted />
              </span>
            ))}
          </span>
          <span className="sp-display text-[1.2em]">
            {g.next.going}
            <small className="text-[0.55em] text-white/50">/{g.next.spots}</small>
          </span>
        </div>
        <div className="mt-[0.5em] flex gap-[0.2em]">
          {Array.from({ length: g.next.spots }, (_, i) => (
            <i key={i} className={cn("h-[0.22em] flex-1 rounded-full", i < g.next.going ? "bg-[var(--sp-accent)]" : "bg-white/15")} />
          ))}
        </div>
        <div className="sp-cta mt-[0.7em]">
          <Check className="size-[0.9em]" aria-hidden="true" /> {g.cta}
        </div>
      </div>
      <div className="sp-card mt-[0.5em]">
        <div className="flex justify-between text-[0.66em]">
          <span>Who's in</span>
          <span className="text-white/50">
            {g.next.going} of {g.next.spots}
          </span>
        </div>
        {g.people.map((pp) => (
          <div key={pp.name} className="mt-[0.5em] flex items-center gap-[0.5em] text-[0.68em]">
            <Avatar name={pp.name} src={pp.photo || undefined} size="xs" tinted />
            <span className="flex-1">{pp.name}</span>
            <span className={pp.status === "In" ? "text-[var(--sp-accent)]" : "text-white/40"}>{pp.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableScreen() {
  const g = sportConfig.group;
  const rows = [...g.people.slice(0, 5)].map((pp, i) => ({ ...pp, pts: [22, 19, 15, 14, 12][i]!, w: [7, 5, 5, 4, 3][i]! }));
  return (
    <div className="sp-screen">
      <div className="sp-display text-[0.95em]">{g.name.toUpperCase()}</div>
      <div className="sp-card mt-[0.7em] grid grid-cols-2 text-center">
        <div>
          <div className="text-[0.55em] uppercase tracking-wider text-white/50">Season</div>
          <div className="sp-display text-[1.45em]">26/27</div>
        </div>
        <div>
          <div className="text-[0.55em] uppercase tracking-wider text-white/50">Gameweek</div>
          <div className="sp-display text-[1.45em]">14</div>
        </div>
      </div>
      <div className="mt-[0.6em] grid grid-cols-3 items-end gap-[0.3em] text-center text-[0.62em]">
        {[1, 0, 2].map((i) => (
          <div key={i}>
            <Avatar name={rows[i]!.name} src={rows[i]!.photo || undefined} size="sm" tinted />
            <div className={cn("sp-podium mt-[0.3em]", i === 0 && "sp-podium-1")} style={{ height: `${[3.6, 2.6, 2][i]}em` }}>
              {i + 1}
            </div>
          </div>
        ))}
      </div>
      <div className="sp-card mt-[0.5em] text-[0.64em]">
        <div className="flex text-white/45">
          <span className="w-[1.6em]">#</span>
          <span className="flex-1">Player</span>
          <span className="w-[2.2em] text-right">W</span>
          <span className="w-[2.6em] text-right">Pts</span>
        </div>
        {rows.map((r, i) => (
          <div key={r.name} className="mt-[0.55em] flex items-center">
            <span className="w-[1.6em] text-white/45">{i + 1}</span>
            <span className="flex flex-1 items-center gap-[0.4em]">
              <Avatar name={r.name} src={r.photo || undefined} size="xs" tinted />
              {r.name}
            </span>
            <span className="w-[2.2em] text-right">{r.w}</span>
            <span className="w-[2.6em] text-right">{r.pts}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const SCREENS = { profile: ProfileScreen, group: GroupScreen, table: TableScreen } as const;
