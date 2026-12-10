import type { Task } from "../types";

export const TASK_SLOT_MINUTES = 30;

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function taskStart(task: Task) {
  if (!task.dueDate || !task.dueTime) return null;
  const [hours, minutes] = task.dueTime.split(":").map(Number);
  const start = new Date(task.dueDate);
  start.setHours(hours, minutes, 0, 0);
  return start;
}

export function tasksOn(tasks: Task[], day: Date) {
  return tasks.filter((task) => task.dueDate && sameDay(task.dueDate, day));
}
