const dayMs = 86_400_000;

export const referenceToday = new Date(2026, 11, 5);

export function toKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysFromToday(date: Date) {
  return Math.round(
    (startOfDay(date).getTime() - referenceToday.getTime()) / dayMs,
  );
}

export function nextWeekday(weekday: number) {
  const offset = (weekday - referenceToday.getDay() + 7) % 7 || 7;
  return addDays(referenceToday, offset);
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatDue(date: Date) {
  const diff = daysFromToday(date);
  if (diff === 0) return "Aujourd’hui";
  if (diff === 1) return "Demain";
  if (diff === -1) return "Hier";
  const weekday = date
    .toLocaleDateString("fr-FR", { weekday: "short" })
    .replace(".", "");
  const month = date
    .toLocaleDateString("fr-FR", { month: "short" })
    .replace(".", "");
  return `${capitalize(weekday)}. ${date.getDate()} ${month}.`;
}

export function postpone(date: Date | undefined) {
  const base = date ? startOfDay(date) : referenceToday;
  const start = base < referenceToday ? referenceToday : base;
  return addDays(start, 1);
}

export function isOverdue(date: Date | undefined) {
  return date !== undefined && daysFromToday(date) < 0;
}

export function isInPeriod(date: Date | undefined, period: string) {
  if (period === "all") return true;
  if (date === undefined) return period !== "today";
  const diff = daysFromToday(date);
  if (period === "today") return diff <= 0;
  if (period === "week") return diff <= 7;
  return diff <= 31;
}
