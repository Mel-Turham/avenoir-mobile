const minute = 60_000;
const dayMs = 86_400_000;

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function weekOf(now: Date, weekStartsOn: 0 | 1) {
  const today = startOfDay(now);
  const offset = (today.getDay() - weekStartsOn + 7) % 7;
  const start = new Date(today);
  start.setDate(today.getDate() - offset);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

export function minutesOn(
  event: { start: Date; end: Date; allDay: boolean },
  day: Date,
) {
  if (event.allDay) return 0;
  const dayStart = day.getTime();
  const dayEnd = dayStart + dayMs;
  const start = Math.max(event.start.getTime(), dayStart);
  const end = Math.min(event.end.getTime(), dayEnd);
  return end > start ? Math.trunc((end - start) / minute) : 0;
}

export function formatClock(date: Date, timeFormat: "12h" | "24h") {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  if (timeFormat === "12h") {
    return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
  }
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

export function formatDuration(minutes: number) {
  if (!minutes) return "0 h";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function daysBetween(now: Date, date: Date) {
  return Math.round(
    (startOfDay(now).getTime() - startOfDay(date).getTime()) / dayMs,
  );
}

export function listTime(date: Date, now: Date, timeFormat: "12h" | "24h") {
  const days = daysBetween(now, date);
  if (days === 0) return formatClock(date, timeFormat);
  if (days === 1) return "Hier";
  if (days < 7) {
    return capitalize(date.toLocaleDateString("fr-FR", { weekday: "short" }));
  }
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

export const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));
