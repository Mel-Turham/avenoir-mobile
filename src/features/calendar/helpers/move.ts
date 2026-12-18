import { type Task, taskStart } from "@/features/tasks";

import type { CalendarEvent } from "../types";
import { formatTime } from "./dates";

export const dropStepMinutes = 15;

export function shiftMinutes(date: Date, minutes: number) {
  const next = new Date(date);
  next.setMinutes(next.getMinutes() + minutes);
  return next;
}

export function movedEvent(
  event: CalendarEvent,
  minutes: number,
): CalendarEvent {
  return {
    ...event,
    start: shiftMinutes(event.start, minutes),
    end: shiftMinutes(event.end, minutes),
  };
}

export function movedTask(task: Task, minutes: number): Partial<Task> {
  const start = taskStart(task);
  if (!start) return {};
  const moved = shiftMinutes(start, minutes);
  const dueDate = new Date(moved);
  dueDate.setHours(0, 0, 0, 0);
  return { dueDate, dueTime: formatTime(moved, "24h") };
}
