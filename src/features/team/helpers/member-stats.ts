import { minutesOn, weekOf } from "@/shared/utils/time";

import type {
  Achievement,
  ActivityEvent,
  ActivityStats,
  ActivityTask,
} from "../types";

const dayMs = 86_400_000;

export function computeActivity({
  events,
  tasks,
  now,
  weekStartsOn,
}: {
  events: ActivityEvent[];
  tasks: ActivityTask[];
  now: Date;
  weekStartsOn: 0 | 1;
}): ActivityStats {
  const weekDays = weekOf(now, weekStartsOn);
  const weekStart = weekDays[0].getTime();
  const weekEnd = weekStart + 7 * dayMs;
  const held = events.filter(
    (event) =>
      event.status !== "cancelled" &&
      event.start.getTime() >= weekStart &&
      event.start.getTime() < weekEnd &&
      event.start.getTime() < now.getTime(),
  );
  const elapsed = held.map((event) => ({
    ...event,
    end: new Date(Math.min(event.end.getTime(), now.getTime())),
  }));
  const dailyMinutes = weekDays.map((day) =>
    elapsed.reduce((total, event) => total + minutesOn(event, day), 0),
  );
  const done = tasks.filter((task) => task.done);
  const dueInWeek = tasks.filter(
    (task) =>
      task.dueDate &&
      task.dueDate.getTime() >= weekStart &&
      task.dueDate.getTime() < weekEnd,
  );
  const priorities = ["high", "medium", "low"] as const;

  const achievements: Achievement[] = [
    ...held.map((event) => ({
      kind: "event" as const,
      key: `event-${event.id}`,
      id: event.id,
      title: event.title,
      date: event.start,
      end: event.end,
      allDay: event.allDay,
      minutes: event.allDay
        ? 0
        : Math.round((event.end.getTime() - event.start.getTime()) / 60_000),
      color: event.color,
      categoryName: event.categoryName,
      location: event.location,
      description: event.description,
      attendees: event.attendees,
    })),
    ...done.map((task) => ({
      kind: "task" as const,
      key: `task-${task.id}`,
      id: task.id,
      title: task.title,
      date: task.dueDate,
      priority: task.priority,
      color: task.color,
      categoryName: task.categoryName,
      description: task.description,
    })),
  ].sort(
    (a, b) =>
      (b.date?.getTime() ?? Number.NEGATIVE_INFINITY) -
      (a.date?.getTime() ?? Number.NEGATIVE_INFINITY),
  );

  return {
    weekDays,
    dailyMinutes,
    spentMinutes: dailyMinutes.reduce((total, value) => total + value, 0),
    heldEvents: held.length,
    doneTasks: done.length,
    totalTasks: tasks.length,
    completion: tasks.length ? done.length / tasks.length : 0,
    overdue: tasks.filter(
      (task) =>
        !task.done && task.dueDate && task.dueDate.getTime() < now.getTime(),
    ).length,
    dueThisWeek: dueInWeek.length,
    doneThisWeek: dueInWeek.filter((task) => task.done).length,
    byPriority: priorities.map((priority) => {
      const group = tasks.filter((task) => task.priority === priority);
      return {
        priority,
        total: group.length,
        done: group.filter((task) => task.done).length,
      };
    }),
    achievements,
  };
}
