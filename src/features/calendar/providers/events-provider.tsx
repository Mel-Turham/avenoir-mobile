import { createContext, type ReactNode, use, useState } from "react";

import type { CalendarEvent } from "../types";

type EventsContextValue = {
  events: CalendarEvent[];
  add: (event: Omit<CalendarEvent, "id">) => void;
};

const EventsContext = createContext<EventsContextValue | null>(null);

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  return (
    <EventsContext
      value={{
        events,
        add: (event) =>
          setEvents((current) => [
            ...current,
            { ...event, id: `event-${Date.now()}` },
          ]),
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
