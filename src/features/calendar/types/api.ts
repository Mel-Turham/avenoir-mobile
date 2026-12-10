import type {
  ApiSuccess,
  Paginated,
  PaginationQuery,
} from "@/shared/types/api";

import type { EventSource, EventStatus } from "./index";

export type ApiEvent = {
  id: string;
  title: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  allDay: boolean;
  categoryId: string;
  attendeeIds: string[];
  status: EventStatus;
  source?: EventSource;
  externalUrl?: string;
  createdById: string | null;
  canEdit: boolean;
  createdAt: string;
  updatedAt: string;
};

export type EventListQuery = PaginationQuery & {
  from?: string;
  to?: string;
  attendeeId?: string;
  categoryId?: string;
  status?: EventStatus;
  q?: string;
};

type EventWritable = {
  title: string;
  description: string | null;
  location: string | null;
  start: string;
  end: string;
  allDay: boolean;
  categoryId: string;
  attendeeIds: string[];
  status: EventStatus;
};

export type CreateEventInput = Pick<EventWritable, "title" | "start" | "end"> &
  Partial<Omit<EventWritable, "title" | "start" | "end">>;
export type UpdateEventInput = Partial<EventWritable>;

export type EventResponse = ApiSuccess<{ event: ApiEvent }>;
export type EventsResponse = ApiSuccess<Paginated<{ events: ApiEvent[] }>>;
