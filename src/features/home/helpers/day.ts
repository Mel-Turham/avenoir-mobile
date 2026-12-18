import {
  addDays,
  type CalendarEvent,
  categoryOf,
  formatDuration,
  formatTime,
  isSameDay,
  longDateLabel,
} from "@/features/calendar";
import { categoryIcons } from "@/features/categories";

import type { AgendaEvent } from "../types";

export const dayCapacityHours = 8;

export function formatHours(hours: number) {
  return formatDuration(Math.round(hours * 60));
}

export function dayLabel(date: Date, now: Date) {
  if (isSameDay(date, now)) return "Aujourd’hui";
  if (isSameDay(date, addDays(now, 1))) return "Demain";
  return longDateLabel(date);
}

export function countByDay(events: CalendarEvent[], days: Date[]) {
  return days.map(
    (day) =>
      events.filter((event) => !event.allDay && isSameDay(event.start, day))
        .length,
  );
}

export function summarizeDay(
  events: CalendarEvent[],
  date: Date,
  now: Date,
  timeFormat: Parameters<typeof formatTime>[1],
) {
  const timed = events
    .filter((event) => !event.allDay && isSameDay(event.start, date))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const agenda: AgendaEvent[] = timed.map((event) => {
    const startMs = event.start.getTime();
    const endMs = event.end.getTime();
    const live = startMs <= now.getTime() && now.getTime() < endMs;
    const category = categoryOf(event.categoryId);
    return {
      id: event.id,
      title: event.title,
      start: formatTime(event.start, timeFormat),
      end: formatTime(event.end, timeFormat),
      place: event.location ?? "",
      color: category.color,
      icon: categoryIcons[category.icon].glyph,
      status: live ? "live" : endMs <= now.getTime() ? "past" : "upcoming",
      progress: live
        ? (now.getTime() - startMs) / (endMs - startMs)
        : undefined,
    };
  });
  const planned = timed.reduce(
    (sum, event) =>
      sum + (event.end.getTime() - event.start.getTime()) / 3_600_000,
    0,
  );
  const done = agenda.filter((event) => event.status === "past").length;

  return {
    agenda,
    planned,
    done,
    total: agenda.length,
    remaining: agenda.length - done,
  };
}
