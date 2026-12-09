import type { SystemColor } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

export type Person = {
  id: string;
  name: string;
  initials: string;
  color: SystemColor;
};

export type Kpi = {
  key: string;
  label: string;
  value: string;
  caption: string;
  icon: Glyph;
  color: SystemColor;
};

export type AgendaEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  place: string;
  color: SystemColor;
  status: "past" | "live" | "upcoming";
  progress?: number;
  attendees?: string[];
};

export type Priority = "urgent" | "high" | "medium";

export type PriorityTask = {
  id: string;
  title: string;
  priority: Priority;
  due: string;
  overdue?: boolean;
  owner: string;
};

export type Presence = "available" | "busy" | "away";

export type TeamMember = {
  person: string;
  status: string;
  presence: Presence;
  load: number;
};

export type WeekDay = {
  key: string;
  label: string;
  hours: number;
  today?: boolean;
};

export type WorkCategory = {
  key: string;
  label: string;
  color: SystemColor;
  share: number;
};

export type SplitDay = {
  key: string;
  label: string;
  segments: { category: string; hours: number }[];
};
