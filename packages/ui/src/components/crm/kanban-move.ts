import type { KanbanColumn } from "./kanban-board";

// Moves shared by the board's pointer and keyboard drags. Not a component of its own.

export interface KanbanPlace {
  /** Column id. */
  column: string;
  /** Position in the column, counted without the card being moved. */
  index: number;
}

export function placeOf(columns: KanbanColumn[], cardId: string): KanbanPlace | null {
  for (const c of columns) {
    const index = c.cards.findIndex((card) => card.id === cardId);
    if (index >= 0) return { column: c.id, index };
  }
  return null;
}

/** The columns with one card moved to `to`. Columns the move doesn't touch keep their identity. */
export function moveCard(columns: KanbanColumn[], cardId: string, to: KanbanPlace): KanbanColumn[] {
  const from = placeOf(columns, cardId);
  if (!from || !columns.some((c) => c.id === to.column) || (from.column === to.column && from.index === to.index)) return columns;
  const card = columns.find((c) => c.id === from.column)!.cards[from.index]!;
  return columns.map((c) => {
    if (c.id !== from.column && c.id !== to.column) return c;
    const cards = c.cards.filter((x) => x.id !== cardId);
    if (c.id === to.column) cards.splice(to.index, 0, card);
    return { ...c, cards };
  });
}

/** Where an arrow key takes the card: up and down within its column, left and right to the same height next door. */
export function stepPlace(columns: KanbanColumn[], cardId: string, key: string): KanbanPlace | null {
  const at = placeOf(columns, cardId);
  if (!at) return null;
  const col = columns.findIndex((c) => c.id === at.column);
  if (key === "ArrowUp") return at.index > 0 ? { ...at, index: at.index - 1 } : null;
  if (key === "ArrowDown") return at.index < columns[col]!.cards.length - 1 ? { ...at, index: at.index + 1 } : null;
  const next = columns[col + (key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : NaN)];
  return next ? { column: next.id, index: Math.min(at.index, next.cards.length) } : null;
}
