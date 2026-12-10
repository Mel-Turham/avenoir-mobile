import { createContext, type ReactNode, use, useState } from "react";

import { seedEvents } from "../helpers/mock-data";
import type { CalendarEvent } from "../types";

type EventsContextValue = {
  events: CalendarEvent[];
  add: (event: Omit<CalendarEvent, "id">) => CalendarEvent;
  update: (id: string, patch: Partial<CalendarEvent>) => void;
  remove: (id: string) => void;
};

const EventsContext = createContext<EventsContextValue | null>(null);

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState(() => seedEvents());

  return (
    <EventsContext
      value={{
        events,
        add: (event) => {
          const created = { ...event, id: `event-${Date.now()}` };
          setEvents((current) => [...current, created]);
          return created;
        },
        update: (id, patch) =>
          setEvents((current) =>
            current.map((event) =>
              event.id === id ? { ...event, ...patch } : event,
            ),
          ),
        remove: (id) =>
          setEvents((current) => current.filter((event) => event.id !== id)),
      }}
    >
      {children}
    </EventsContext>
  );
}

export function useEvents() {
  const context = use(EventsContext);
  if (!context) throw new Error("useEvents must be used within EventsProvider");
  return context;
}
