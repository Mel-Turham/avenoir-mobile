import { createContext, type ReactNode, use, useState } from "react";

import { canMoveEvent } from "../helpers/events";
import { seedEvents } from "../helpers/mock-data";
import type { CalendarEvent } from "../types";

type EventsContextValue = {
  events: CalendarEvent[];
  saveEvent: (event: CalendarEvent) => void;
  deleteEvent: (id: string) => void;
};

const EventsContext = createContext<EventsContextValue | null>(null);

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState(() => seedEvents());

  const readOnly = (event: CalendarEvent | undefined) =>
    Boolean(event) && !canMoveEvent(event as CalendarEvent);

  const saveEvent = (event: CalendarEvent) => {
    setEvents((current) => {
      const before = current.find((item) => item.id === event.id);
      if (readOnly(before)) return current;
      if (!before) return [...current, { source: "avenoir", ...event }];
      return current.map((item) =>
        item.id === event.id ? { ...before, ...event } : item,
      );
    });
  };

  const deleteEvent = (id: string) => {
    setEvents((current) => {
      if (readOnly(current.find((item) => item.id === id))) return current;
      return current.filter((item) => item.id !== id);
    });
  };

  return (
    <EventsContext value={{ events, saveEvent, deleteEvent }}>
      {children}
    </EventsContext>
  );
}

export function useEvents() {
  const context = use(EventsContext);
  if (!context) throw new Error("useEvents must be used within EventsProvider");
  return context;
}
