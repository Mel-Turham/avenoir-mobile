import type { AccentColor } from "@/shared/theme";

export type CalendarView = "day" | "week" | "month";

export type TimeFormat = "24h" | "12h";

export type UserSettings = {
  accentColor: AccentColor;
  weekStartsOn: 0 | 1;
  weekendDays: number[];
  defaultView: CalendarView;
  dayStartHour: number;
  defaultEventMinutes: number;
  timeFormat: TimeFormat;
  showWeekends: boolean;
  notifyEmail: boolean;
  notifyPush: boolean;
  reminderMinutes: number;
};

export type UserStatus = "available" | "busy" | "away";

export type Profile = {
  name: string;
  username: string;
  email: string;
  phone?: string;
  location?: string;
  status: UserStatus;
  image?: string;
  googleLinked: boolean;
  hasPassword: boolean;
};

export type Session = {
  id: string;
  device: string;
  kind: "phone" | "laptop" | "tablet";
  location: string;
  lastActive: string;
  signedIn: string;
  current?: boolean;
};

export type ImportedCalendar = {
  id: string;
  name: string;
  color: string;
  enabled: boolean;
};

export type CalendarProvider = {
  id: "google" | "outlook";
  name: string;
  description: string;
  connected: boolean;
  calendars: ImportedCalendar[];
};

export type MailBrand = "gmail" | "outlook" | "other";

export type MailRealtime = "push" | "polling";

export type MailAccount = {
  id: string;
  email: string;
  label?: string;
  brand: MailBrand;
  realtime: MailRealtime;
};

export type SettingsSection =
  | "profile"
  | "security"
  | "workspace"
  | "appearance"
  | "calendar"
  | "region"
  | "notifications"
  | "integrations"
  | "snackbar";
