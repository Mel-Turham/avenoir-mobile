import type { SystemColor } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

export type { Person } from "@/shared/data/people";

export type AgendaEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  place: string;
  color: SystemColor;
  icon: Glyph;
  status: "past" | "live" | "upcoming";
  progress?: number;
  attendees?: string[];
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
