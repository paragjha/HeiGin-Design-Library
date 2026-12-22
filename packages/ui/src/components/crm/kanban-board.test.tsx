import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { KanbanBoard, type KanbanColumn, type KanbanMove } from "./kanban-board";
import { moveCard, stepPlace } from "./kanban-move";

const columns: KanbanColumn[] = [
  { id: "new", title: "New", cards: [{ id: "a", title: "Call Northwind" }, { id: "b", title: "Send quote" }] },
  { id: "won", title: "Won", done: true, cards: [{ id: "c", title: "Sign contract" }] },
  { id: "lost", title: "Lost", cards: [] },
];
const ids = (cols: KanbanColumn[]) => cols.map((c) => c.cards.map((x) => x.id).join(""));

describe("moveCard", () => {
  it("moves within a column, across columns and into an empty one", () => {
    expect(ids(moveCard(columns, "a", { column: "new", index: 1 }))).toEqual(["ba", "c", ""]);
    expect(ids(moveCard(columns, "a", { column: "won", index: 1 }))).toEqual(["b", "ca", ""]);
    expect(ids(moveCard(columns, "c", { column: "lost", index: 0 }))).toEqual(["ab", "", "c"]);
  });

  it("changes nothing for an unknown card, an unknown column or a move to the same place", () => {
    expect(moveCard(columns, "zz", { column: "won", index: 0 })).toBe(columns);
    expect(moveCard(columns, "a", { column: "zz", index: 0 })).toBe(columns);
    expect(moveCard(columns, "a", { column: "new", index: 0 })).toBe(columns);
  });

  it("steps with the arrow keys and stops at the edges", () => {
    expect(stepPlace(columns, "a", "ArrowUp")).toBeNull();
    expect(stepPlace(columns, "a", "ArrowLeft")).toBeNull();
    expect(stepPlace(columns, "b", "ArrowRight")).toEqual({ column: "won", index: 1 });
    expect(stepPlace(columns, "c", "ArrowRight")).toEqual({ column: "lost", index: 0 });
  });
});

function Board({ onMove }: { onMove: (move: KanbanMove) => void }) {
  const [cols, setCols] = React.useState(columns);
  return (
    <KanbanBoard
      label="Deals"
      columns={cols}
      onColumnsChange={(next, move) => {
        setCols(next);
        onMove(move);
      }}
    />
  );
}

describe("KanbanBoard", () => {
  it("moves a card with the keyboard, keeps focus on it and says where it went", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const { container } = render(<Board onMove={onMove} />);
    screen.getByRole("button", { name: /Call Northwind/ }).focus();
    await user.keyboard(" {ArrowRight}");
    expect(within(screen.getByRole("region", { name: /Won/ })).getByRole("button", { name: /Call Northwind/ })).toHaveFocus();
    expect(onMove).not.toHaveBeenCalled();
    await user.keyboard(" ");
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ cardId: "a", from: { column: "new", index: 0 }, to: { column: "won", index: 0 } });
    expect(screen.getByRole("status")).toHaveTextContent("Call Northwind: dropped in Won, 1 of 2");
    await expectNoAxeViolations(container);
  });

  it("puts the card back on Escape", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    render(<Board onMove={onMove} />);
    screen.getByRole("button", { name: /Send quote/ }).focus();
    await user.keyboard(" {ArrowRight}{Escape}");
    expect(within(screen.getByRole("region", { name: /New/ })).getByRole("button", { name: /Send quote/ })).toBeInTheDocument();
    expect(onMove).not.toHaveBeenCalled();
  });
});
