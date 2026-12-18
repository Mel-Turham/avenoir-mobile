import type { TimeFormat } from "@/features/settings";
import { capitalize } from "@/shared/utils/time";

export const minute = 60_000;
export const dayMs = 86_400_000;

const months = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const shortMonths = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];

const weekdays = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
];

export const weekdayLetters = ["D", "L", "M", "M", "J", "V", "S"];

export function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function addMonths(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * minute);
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(date: Date) {
  return isSameDay(date, new Date());
}

export function startOfWeek(date: Date, weekStartsOn: 0 | 1) {
  const day = startOfDay(date);
  const diff = (day.getDay() - weekStartsOn + 7) % 7;
  return addDays(day, -diff);
}

export function weekDays(date: Date, weekStartsOn: 0 | 1) {
  const start = startOfWeek(date, weekStartsOn);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function monthWeeks(date: Date, weekStartsOn: 0 | 1) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const start = startOfWeek(first, weekStartsOn);
  const weeks: Date[][] = [];
  let cursor = start;
  while (cursor <= last) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(cursor, index)));
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

export function minutesOfDay(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

export function formatTime(date: Date, timeFormat: TimeFormat) {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  if (timeFormat === "12h") {
    const suffix = hours < 12 ? "AM" : "PM";
    return `${hours % 12 || 12}:${minutes} ${suffix}`;
  }
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

export { formatDuration } from "@/shared/utils/time";

export function monthLabel(date: Date) {
  return `${capitalize(months[date.getMonth()])} ${date.getFullYear()}`;
}

export function dayLabel(date: Date) {
  return `${date.getDate()} ${months[date.getMonth()]}`;
}

export function shortDayLabel(date: Date) {
  return `${date.getDate()} ${shortMonths[date.getMonth()]}`;
}

export function weekRangeLabel(days: Date[]) {
  const first = days[0];
  const last = days[days.length - 1];
  if (first.getMonth() === last.getMonth()) {
    return `${first.getDate()} – ${shortDayLabel(last)}`;
  }
  return `${shortDayLabel(first)} – ${shortDayLabel(last)}`;
}

export function weekdayName(date: Date) {
  return weekdays[date.getDay()];
}

export function longDateLabel(date: Date) {
  return `${capitalize(weekdayName(date))} ${dayLabel(date)}`;
}

function dayNumber(date: Date) {
  return Math.round(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMs,
  );
}

export function shiftPeriod(
  date: Date,
  view: "month" | "week" | "day",
  count: number,
) {
  if (view === "month") return addMonths(date, count);
  return addDays(date, view === "week" ? count * 7 : count);
}

export function periodIndex(
  date: Date,
  view: "month" | "week" | "day",
  weekStartsOn: 0 | 1,
) {
  if (view === "month") return date.getFullYear() * 12 + date.getMonth();
  if (view === "week") {
    return Math.floor(dayNumber(startOfWeek(date, weekStartsOn)) / 7);
  }
  return dayNumber(date);
}

export function periodLabel(
  date: Date,
  view: "month" | "week" | "day",
  weekStartsOn: 0 | 1,
) {
  if (view === "month") return monthLabel(date);
  if (view === "week") return weekRangeLabel(weekDays(date, weekStartsOn));
  return dayLabel(date);
}
