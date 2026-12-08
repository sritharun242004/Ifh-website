"use client";

import { useState, type ReactNode } from "react";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

export type Stage<S extends string> = { id: S; label: string; color: string };

/**
 * A stage board: one column per stage, cards dragged between columns (mouse, touch or keyboard:
 * Space to pick up, arrows to move, Space to drop). The parent owns the items and saves the move;
 * the board only reports which card went to which stage.
 */
export default function Kanban<T, S extends string>({
  stages,
  items,
  idOf,
  stageOf,
  card,
  label,
  onOpen,
  onMove,
}: {
  stages: Stage<S>[];
  items: T[];
  idOf: (item: T) => string;
  stageOf: (item: T) => S;
  card: (item: T) => ReactNode;
  label: (item: T) => string;
  onOpen: (item: T) => void;
  onMove: (item: T, to: S) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] } }),
  );
  const byId = new Map(items.map((i) => [idOf(i), i]));
  const active = activeId ? byId.get(activeId) : undefined;

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    const item = byId.get(String(active.id));
    const to = over ? (String(over.id) as S) : null;
    if (item && to && stages.some((s) => s.id === to) && stageOf(item) !== to) onMove(item, to);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => setActiveId(String(active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="board">
        {stages.map((s) => (
          <Column key={s.id} stage={s} count={items.filter((i) => stageOf(i) === s.id).length}>
            {items
              .filter((i) => stageOf(i) === s.id)
              .map((i) => (
                <Card key={idOf(i)} id={idOf(i)} label={label(i)} onOpen={() => onOpen(i)}>
                  {card(i)}
                </Card>
              ))}
          </Column>
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
        {active ? <div className="leadCard overlay">{card(active)}</div> : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column<S extends string>({ stage, count, children }: { stage: Stage<S>; count: number; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  return (
    <section className={`column ${isOver ? "over" : ""}`} aria-label={stage.label}>
      <div className="columnHead">
        <i className="dot" style={{ background: stage.color }} />
        {stage.label}
        <em>{count}</em>
      </div>
      <div ref={setNodeRef} className="columnBody">
        {children}
        {count === 0 && <p className="empty">Drop here</p>}
      </div>
    </section>
  );
}

function Card({ id, label, onOpen, children }: { id: string; label: string; onOpen: () => void; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`leadCard ${isDragging ? "ghost" : ""}`}
      style={{ transform: CSS.Translate.toString(transform) }}
      {...attributes}
      {...listeners}
      aria-label={`${label}. Press Enter to open, Space to move.`}
      onClick={() => !isDragging && onOpen()}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !isDragging) onOpen();
        else listeners?.onKeyDown?.(e);
      }}
    >
      {children}
    </div>
  );
}
