import type { SystemColor } from "@/shared/theme";

export type EventStatus = "confirmed" | "tentative" | "cancelled";

export type EventSource = "avenoir" | "google" | "outlook";

export type CalendarEvent = {
  id: string;
  title: string;
  description?: string;
  location?: string;
  start: Date;
  end: Date;
  allDay: boolean;
  categoryId: string;
  attendeeIds: string[];
  status: EventStatus;
  canEdit?: boolean;
  createdById?: string | null;
  source?: EventSource;
  externalUrl?: string;
};

export type CalendarView = "day" | "week" | "month";

export type EventCategory = {
  id: string;
  name: string;
  color: SystemColor;
};

export type Member = {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: SystemColor;
};
