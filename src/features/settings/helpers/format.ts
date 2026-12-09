import type { AccentColor, ThemeMode } from "@/shared/theme";

import type { CalendarView, TimeFormat, UserStatus } from "../types";

export const themeLabels: Record<ThemeMode, string> = {
  system: "Système",
  light: "Clair",
  dark: "Sombre",
};

export const accentOptions: { value: AccentColor; label: string }[] = [
  { value: "blue", label: "Bleu" },
  { value: "purple", label: "Violet" },
  { value: "pink", label: "Rose" },
  { value: "orange", label: "Orange" },
  { value: "green", label: "Vert" },
  { value: "cyan", label: "Cyan" },
];

export const viewLabels: Record<CalendarView, string> = {
  day: "Jour",
  week: "Semaine",
  month: "Mois",
};

export const statusLabels: Record<UserStatus, string> = {
  available: "Disponible",
  busy: "Occupé",
  away: "Absent",
};

export const weekdays = [
  { value: 1, short: "L", label: "Lundi" },
  { value: 2, short: "M", label: "Mardi" },
  { value: 3, short: "M", label: "Mercredi" },
  { value: 4, short: "J", label: "Jeudi" },
  { value: 5, short: "V", label: "Vendredi" },
  { value: 6, short: "S", label: "Samedi" },
  { value: 0, short: "D", label: "Dimanche" },
];

export const timeFormatLabels: Record<TimeFormat, string> = {
  "24h": "24 h",
  "12h": "12 h",
};

export function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest}` : `${hours} h`;
}

export const dayStartOptions = [5, 6, 7, 8, 9, 10];

export const durationOptions = [15, 30, 45, 60, 90, 120];

export const reminderOptions = [0, 5, 10, 15, 30, 60];

export function formatReminder(minutes: number) {
  return minutes === 0 ? "Aucun" : `${formatDuration(minutes)} avant`;
}
