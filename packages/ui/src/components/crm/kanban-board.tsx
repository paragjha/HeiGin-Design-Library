"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { Avatar } from "../ui/avatar";
import styles from "./kanban-board.module.css";
import { moveCard, placeOf, stepPlace, type KanbanPlace } from "./kanban-move";

export interface KanbanCard {
  id: string;
  title: string;
  /** Any CSS background for the strip across the top: a gradient, or `url(…) center / cover`. */
  cover?: string;
  /** A chip on the cover. */
  coverLabel?: string;
  /** What kind of work it is, shown at the bottom left. */
  tag?: string;
  tagIcon?: React.ReactNode;
  /** Short date, shown as written. */
  date?: string;
  /** Full name; shown as initials. */
  assignee?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  icon?: React.ReactNode;
  /** Cards here are finished: they get a tick, and their colours calm down. */
  done?: boolean;
  cards: KanbanCard[];
}

export interface KanbanMove {
  cardId: string;
  from: KanbanPlace;
  to: KanbanPlace;
}

export interface KanbanBoardProps {
  columns: KanbanColumn[];
  /** Called once per finished move, with the new columns and what moved. */
  onColumnsChange: (columns: KanbanColumn[], move: KanbanMove) => void;
  /** Accessible name of the board. */
  label: string;
  className?: string;
}

interface Drag {
  id: string;
  mode: "pointer" | "keys";
  to: KanbanPlace;
  width: number;
  height: number;
}

const START_PX = 5; // a press that moves less than this is not a drag
const TOUCH_HOLD_MS = 220; // touch must rest first, so a swipe still scrolls
const EDGE_PX = 44; // dragging this close to the side scrolls the board
const SLIDE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SETTLE = "cubic-bezier(0.3, 1.25, 0.45, 1)";

const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

function CardFace({ card, done }: { card: KanbanCard; done?: boolean }) {
  return (
    <div className={styles.card} data-done={done || undefined}>
      {card.cover && (
        <div className={styles.cover}>
          <span className={styles.art} style={{ background: card.cover }} />
          {card.coverLabel && <span className={styles.chip}>{card.coverLabel}</span>}
        </div>
      )}
      <div className={styles.title}>
        <span>{card.title}</span>
        <svg className={styles.tick} viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="8" fill="currentColor" />
          <path d="m4.8 8.3 2.2 2.2 4.2-4.6" stroke="var(--hg-color-surface)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {(card.tag || card.date || card.assignee) && (
        <div className={styles.meta}>
          {card.tagIcon && (
            <span className={styles.tagIcon} aria-hidden="true">
              {card.tagIcon}
            </span>
          )}
          <span className={styles.tag}>{card.tag}</span>
          {card.date && <span className={styles.date}>{card.date}</span>}
          {card.assignee && <Avatar name={card.assignee} size="xs" className={styles.who} />}
        </div>
      )}
    </div>
  );
}

/**
 * A board you sort by dragging. The card lifts, leans into the movement and trails the pointer
 * while a hatched slot slides to where it will land and the other cards make room. Works with
 * touch (press, then drag) and with the keyboard (Space, arrows, Space).
 */
export function KanbanBoard({ columns, onColumnsChange, label, className }: KanbanBoardProps) {
  const [drag, setDragState] = React.useState<Drag | null>(null);
  const [message, setMessage] = React.useState("");
  const root = React.useRef<HTMLDivElement>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const float = React.useRef<HTMLDivElement>(null);
  const uid = React.useId();

  // The handlers below outlive a render, so they read the latest values from here.
  const live = React.useRef({ drag, columns, onColumnsChange });
  React.useLayoutEffect(() => {
    live.current.columns = columns;
    live.current.onColumnsChange = onColumnsChange;
  });
  const before = React.useRef(new Map<string, DOMRect>());
  const stop = React.useRef<(() => void) | null>(null);
  const refocus = React.useRef(false);
  const dragging = React.useRef(false);

  const cardEls = () => Array.from(root.current?.querySelectorAll<HTMLElement>("[data-card]") ?? []);
  const setDrag = (next: Drag | null) => {
    // Remember where every card is on screen, so the layout effect can slide it from there.
    before.current = new Map(cardEls().map((el) => [el.dataset.card!, el.getBoundingClientRect()]));
    live.current.drag = next;
    setDragState(next);
  };

  const view = drag ? moveCard(columns, drag.id, drag.to) : columns;

  React.useLayoutEffect(() => {
    const from = before.current;
    before.current = new Map();
    for (const el of cardEls()) {
      const old = from.get(el.dataset.card!);
      if (!old || !el.animate || still()) continue;
      el.getAnimations().forEach((a) => a.cancel());
      const now = el.getBoundingClientRect();
      const dx = old.left - now.left;
      const dy = old.top - now.top;
      if (Math.abs(dx) + Math.abs(dy) > 0.5) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 280, easing: SLIDE });
    }
    if (refocus.current && drag) {
      refocus.current = false;
      root.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(drag.id)}"] [role="button"]`)?.focus();
    }
  }, [drag, columns]);

  React.useEffect(() => () => stop.current?.(), []);

  const say = (id: string, verb: string, at: KanbanPlace) => {
    const cols = moveCard(live.current.columns, id, at);
    const col = cols.find((c) => c.id === at.column)!;
    setMessage(`${col.cards[at.index]!.title}: ${verb} ${col.title}, ${at.index + 1} of ${col.cards.length}`);
  };

  const commit = (d: Drag) => {
    const { columns: cols, onColumnsChange: change } = live.current;
    const from = placeOf(cols, d.id);
    if (!from) return;
    say(d.id, "dropped in", d.to);
    if (from.column !== d.to.column || from.index !== d.to.index) change(moveCard(cols, d.id, d.to), { cardId: d.id, from, to: d.to });
  };

  /** Where the card would land with its middle at (x, y). Reads layout positions, so cards still sliding don't confuse it. */
  const landing = (d: Drag, x: number, y: number): KanbanPlace => {
    const cols = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-column]"));
    let best = cols[0]!;
    for (const c of cols) if (x >= c.getBoundingClientRect().left) best = c;
    const list = best.querySelector<HTMLElement>("ol")!;
    const top = list.getBoundingClientRect().top;
    const others = Array.from(list.children).filter((el) => (el as HTMLElement).dataset.card !== d.id) as HTMLElement[];
    return { column: best.dataset.column!, index: others.filter((el) => top + el.offsetTop + el.offsetHeight / 2 < y).length };
  };

  const lift = (id: string, face: HTMLElement, at: { x: number; y: number }) => {
    const rect = face.getBoundingClientRect();
    const grab = { x: at.x - rect.left, y: at.y - rect.top };
    const pointer = { ...at };
    const origin = placeOf(live.current.columns, id)!;
    const box = root.current!.getBoundingClientRect();
    const pos = { x: rect.left - box.left, y: rect.top - box.top, tilt: 0 };
    let raf = 0;
    let last = 0;
    setDrag({ id, mode: "pointer", to: origin, width: rect.width, height: rect.height });
    dragging.current = true;
    say(id, "lifted from", origin);

    const place = () => {
      if (float.current) float.current.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${pos.tilt}deg) scale(1.025)`;
    };
    const tick = (now: number) => {
      const dt = last ? Math.min(48, now - last) : 16;
      last = now;
      const d = live.current.drag;
      const s = scroller.current;
      if (!d || !s) return;
      const b = root.current!.getBoundingClientRect();
      if (pointer.x < b.left + EDGE_PX) s.scrollLeft -= dt * 0.6;
      else if (pointer.x > b.right - EDGE_PX) s.scrollLeft += dt * 0.6;
      const follow = still() ? 1 : 1 - Math.exp(-dt / 42);
      const nx = pos.x + (pointer.x - grab.x - b.left - pos.x) * follow;
      const lean = still() ? 0 : Math.max(-7, Math.min(7, ((nx - pos.x) / dt) * 6));
      pos.y += (pointer.y - grab.y - b.top - pos.y) * follow;
      pos.x = nx;
      pos.tilt += (lean - pos.tilt) * (1 - Math.exp(-dt / 80));
      place();
      const to = landing(d, pointer.x, pointer.y - grab.y + d.height / 2);
      if (to.column !== d.to.column || to.index !== d.to.index) setDrag({ ...d, to });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const finish = (keep: boolean) => {
      off();
      const d = live.current.drag;
      if (!d) return;
      const landed = keep ? d : { ...d, to: origin };
      if (!keep) setDrag(landed);
      commit(landed);
      const end = () => {
        if (live.current.drag?.id === id) setDrag(null);
      };
      // One frame later the slot is where the card belongs; glide into it.
      requestAnimationFrame(() => {
        const slot = root.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`);
        const el = float.current;
        if (!slot || !el?.animate || still()) return end();
        const list = slot.parentElement!.getBoundingClientRect();
        const b = root.current!.getBoundingClientRect();
        const x = list.left - b.left + slot.offsetLeft;
        const y = list.top - b.top + slot.offsetTop;
        const glide = el.animate([{ transform: el.style.transform }, { transform: `translate(${x}px, ${y}px) rotate(0deg) scale(1)` }], { duration: 300, easing: SETTLE, fill: "forwards" });
        glide.onfinish = glide.oncancel = end;
      });
    };
    const up = () => finish(true);
    const cancel = () => finish(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel();
    };
    const off = () => {
      cancelAnimationFrame(raf);
      dragging.current = false;
      stop.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    stop.current = off;
  };

  /** A press becomes a drag once a mouse moves a little, or a finger has rested. */
  const press = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0) return;
    const current = live.current.drag;
    if (current?.mode === "pointer") return; // still gliding into its slot
    if (current) {
      commit(current);
      setDrag(null);
    }
    const face = e.currentTarget;
    const start = { x: e.clientX, y: e.clientY };
    const touch = e.pointerType === "touch";
    const begin = () => {
      off();
      lift(id, face, start);
    };
    const timer = touch ? setTimeout(begin, TOUCH_HOLD_MS) : undefined;
    const move = (m: PointerEvent) => {
      if (Math.hypot(m.clientX - start.x, m.clientY - start.y) < START_PX) return;
      if (touch) off();
      else begin();
    };
    const off = () => {
      clearTimeout(timer);
      stop.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", off);
      window.removeEventListener("pointercancel", off);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", off);
    window.addEventListener("pointercancel", off);
    stop.current = off;
  };

  // Once a finger has picked a card up, the page must not scroll under it. React's touch handlers are passive, so listen directly.
  React.useEffect(() => {
    const el = root.current;
    const block = (e: TouchEvent) => {
      if (dragging.current && e.cancelable) e.preventDefault();
    };
    el?.addEventListener("touchmove", block, { passive: false });
    return () => el?.removeEventListener("touchmove", block);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent, id: string) => {
    const d = live.current.drag;
    if (d?.mode === "pointer") return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (d) {
        refocus.current = true;
        commit(d);
        setDrag(null);
        return;
      }
      const to = placeOf(live.current.columns, id)!;
      setDrag({ id, mode: "keys", to, width: 0, height: 0 });
      say(id, "lifted from", to);
    } else if (d && e.key.startsWith("Arrow")) {
      e.preventDefault();
      const to = stepPlace(moveCard(live.current.columns, d.id, d.to), d.id, e.key);
      if (!to) return;
      refocus.current = true;
      setDrag({ ...d, to });
      say(d.id, "over", to);
    } else if (d && e.key === "Escape") {
      e.preventDefault();
      const to = placeOf(live.current.columns, d.id)!;
      refocus.current = true;
      setDrag({ ...d, to }); // send it home first, so focus follows it
      say(d.id, "back in", to);
      requestAnimationFrame(() => setDrag(null));
    } else if (d && e.key === "Tab") {
      commit(d);
      setDrag(null);
    }
  };

  // From `columns`, not `view`: the card in hand only takes on its new column's look once it is dropped.
  const held = drag && columns.flatMap((c) => c.cards.map((card) => ({ card, done: c.done }))).find((x) => x.card.id === drag.id);

  return (
    <div ref={root} className={cn(styles.root, className)} role="group" aria-label={label} data-dragging={drag?.mode === "pointer" || undefined}>
      <div ref={scroller} className={styles.scroller}>
        {view.map((c) => (
          <section key={c.id} className={styles.column} data-column={c.id} data-over={drag?.to.column === c.id || undefined} aria-labelledby={`${uid}-${c.id}`}>
            <h3 id={`${uid}-${c.id}`} className={styles.head}>
              {c.icon && (
                <span className={styles.icon} aria-hidden="true">
                  {c.icon}
                </span>
              )}
              {c.title}
              <span className={styles.count}>{c.cards.length}</span>
            </h3>
            <ol className={styles.list}>
              {c.cards.map((card) => {
                const lifted = drag?.id === card.id;
                const away = lifted && drag.mode === "pointer";
                return (
                  <li key={card.id} data-card={card.id} className={styles.item} data-away={away || undefined} style={away ? { height: drag.height } : undefined}>
                    <div
                      role="button"
                      tabIndex={0}
                      className={styles.handle}
                      data-lifted={lifted || undefined}
                      aria-pressed={lifted}
                      aria-roledescription="Movable card"
                      aria-describedby={`${uid}-hint`}
                      onPointerDown={(e) => press(e, card.id)}
                      onKeyDown={(e) => onKeyDown(e, card.id)}
                      onContextMenu={(e) => dragging.current && e.preventDefault()}
                    >
                      <CardFace card={card} done={c.done} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      {held && drag.mode === "pointer" && (
        <div ref={float} className={styles.float} style={{ width: drag.width }} aria-hidden="true">
          <CardFace card={held.card} done={held.done} />
        </div>
      )}
      <span id={`${uid}-hint`} className={styles.sr}>
        Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.
      </span>
      <span role="status" className={styles.sr}>
        {message}
      </span>
    </div>
  );
}
