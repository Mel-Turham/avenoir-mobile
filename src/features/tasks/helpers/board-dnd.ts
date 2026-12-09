import type { Task, TaskStatus } from "../types";

export type Placement = {
  status: TaskStatus;
  index: number;
  beforeId: string | null;
};

export const cardGap = 8;

export function placementIn(
  status: TaskStatus,
  ids: string[],
  heights: Map<string, number>,
  localY: number,
  gap = cardGap,
): Placement {
  let top = 0;
  let index = 0;
  for (const id of ids) {
    const height = heights.get(id) ?? 0;
    if (localY > top + height / 2) {
      index += 1;
      top += height + gap;
    } else {
      break;
    }
  }
  return { status, index, beforeId: ids[index] ?? null };
}

export function samePlacement(a: Placement | null, b: Placement | null) {
  return (
    a === b ||
    (a !== null && b !== null && a.status === b.status && a.index === b.index)
  );
}

export function moveInList(
  tasks: Task[],
  id: string,
  status: TaskStatus,
  beforeId: string | null,
) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return tasks;
  const rest = tasks.filter((item) => item.id !== id);
  const completed = task.completed ?? task.status === "done";
  const moved = { ...task, status, completed };
  const target = beforeId
    ? rest.find((item) => item.id === beforeId && item.status === status)
    : undefined;
  const at = target ? rest.indexOf(target) : rest.length;
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}
