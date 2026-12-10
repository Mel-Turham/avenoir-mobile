import { minutesOn, weekOf } from "@/shared/utils/time";

import type { Category } from "../types";

const dayMs = 86_400_000;

export type StatsEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  categoryId: string;
  attendeeIds: string[];
  status: string;
};

export type StatsTask = {
  categoryId: string;
  done: boolean;
};

export type CategoryStats = {
  upcoming: number;
  weekEvents: number;
  weekMinutes: number;
  share: number;
  openTasks: number;
  totalTasks: number;
  nextEvent: StatsEvent | null;
  dailyMinutes: number[];
  peopleIds: string[];
};

export function computeCategoryStats({
  categories,
  events,
  tasks,
  now,
  weekStartsOn,
}: {
  categories: Category[];
  events: StatsEvent[];
  tasks: StatsTask[];
  now: Date;
  weekStartsOn: 0 | 1;
}) {
  const weekDays = weekOf(now, weekStartsOn);
  const weekStart = weekDays[0].getTime();
  const weekEnd = weekStart + 7 * dayMs;
  const active = events.filter((event) => event.status !== "cancelled");

  const stats = new Map<string, CategoryStats>();
  for (const category of categories) {
    const own = active.filter((event) => event.categoryId === category.id);
    const week = own.filter(
      (event) =>
        event.start.getTime() < weekEnd && event.end.getTime() > weekStart,
    );
    const dailyMinutes = weekDays.map((day) =>
      week.reduce((sum, event) => sum + minutesOn(event, day), 0),
    );
    const upcoming = own
      .filter((event) => event.start > now)
      .sort((a, b) => a.start.getTime() - b.start.getTime());
    const ownTasks = tasks.filter((task) => task.categoryId === category.id);
    stats.set(category.id, {
      upcoming: upcoming.length,
      weekEvents: week.length,
      weekMinutes: dailyMinutes.reduce((sum, value) => sum + value, 0),
      share: 0,
      openTasks: ownTasks.filter((task) => !task.done).length,
      totalTasks: ownTasks.length,
      nextEvent: upcoming[0] ?? null,
      dailyMinutes,
      peopleIds: [...new Set(week.flatMap((event) => event.attendeeIds))],
    });
  }

  const totalMinutes = [...stats.values()].reduce(
    (sum, item) => sum + item.weekMinutes,
    0,
  );
  for (const item of stats.values()) {
    item.share = totalMinutes
      ? Math.round((item.weekMinutes / totalMinutes) * 100)
      : 0;
  }

  const empty: CategoryStats = {
    upcoming: 0,
    weekEvents: 0,
    weekMinutes: 0,
    share: 0,
    openTasks: 0,
    totalTasks: 0,
    nextEvent: null,
    dailyMinutes: [0, 0, 0, 0, 0, 0, 0],
    peopleIds: [],
  };

  return {
    statsOf: (category: Category) => stats.get(category.id) ?? empty,
    totalMinutes,
    weekDays,
  };
}

export { formatClock, formatDuration } from "@/shared/utils/time";
