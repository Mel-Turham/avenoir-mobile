import { minutesOn, weekOf } from "@/shared/utils/time";

import type {
  Achievement,
  ActivityEvent,
  ActivityStats,
  ActivityTask,
  MemberEvent,
  MemberStats,
  MemberStatus,
  MemberTask,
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

export const WEEKLY_CAPACITY_MINUTES = 35 * 60;

export function loadColor(load: number) {
  if (load >= 0.85) return "red" as const;
  if (load >= 0.6) return "orange" as const;
  return "green" as const;
}

export function computeMemberStats({
  status,
  statusLabel,
  events,
  tasks,
  now,
  weekStartsOn,
}: {
  status: MemberStatus;
  statusLabel: string;
  events: (MemberEvent & { status: string })[];
  tasks: (MemberTask & { done: boolean })[];
  now: Date;
  weekStartsOn: 0 | 1;
}): MemberStats {
  const weekDays = weekOf(now, weekStartsOn);
  const weekStart = weekDays[0].getTime();
  const weekEnd = weekStart + 7 * dayMs;
  const active = events.filter((event) => event.status !== "cancelled");
  const inWeek = active.filter(
    (event) =>
      event.start.getTime() < weekEnd && event.end.getTime() > weekStart,
  );
  const weekMinutes = weekDays.reduce(
    (total, day) =>
      total + inWeek.reduce((sum, event) => sum + minutesOn(event, day), 0),
    0,
  );
  const upcoming = active
    .filter((event) => event.end.getTime() > now.getTime())
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const current = upcoming.find(
    (event) => !event.allDay && event.start.getTime() <= now.getTime(),
  );
  const open = tasks
    .filter((task) => !task.done)
    .sort(
      (a, b) =>
        (a.dueDate?.getTime() ?? Number.POSITIVE_INFINITY) -
        (b.dueDate?.getTime() ?? Number.POSITIVE_INFINITY),
    );

  return {
    activity:
      current && status === "busy"
        ? `En réunion · ${current.title}`
        : statusLabel,
    weekMinutes,
    load: Math.min(weekMinutes / WEEKLY_CAPACITY_MINUTES, 1),
    weekEvents: inWeek.length,
    openTasks: open.length,
    totalTasks: tasks.length,
    nextEvent:
      upcoming.find((event) => event.start.getTime() > now.getTime()) ?? null,
    upcoming: upcoming.slice(0, 5),
    open,
  };
}
