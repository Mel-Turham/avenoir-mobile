import type { TimeFormat } from "@/features/settings";

import type { CalendarEvent } from "../types";
import { endOfDay, formatTime, minute, startOfDay } from "./dates";

export function formatEventRange(event: CalendarEvent, timeFormat: TimeFormat) {
  if (event.allDay) return "Toute la journée";
  return `${formatTime(event.start, timeFormat)} – ${formatTime(event.end, timeFormat)}`;
}

export function eventMinutes(event: CalendarEvent) {
  return event.allDay
    ? 0
    : Math.round((event.end.getTime() - event.start.getTime()) / minute);
}

export function occursOn(event: CalendarEvent, day: Date) {
  const dayStart = startOfDay(day);
  if (event.allDay) {
    return (
      startOfDay(event.start) <= dayStart && startOfDay(event.end) >= dayStart
    );
  }
  return event.start <= endOfDay(day) && event.end > dayStart;
}

export function eventsOn(events: CalendarEvent[], day: Date) {
  return events
    .filter((event) => occursOn(event, day))
    .sort(
      (a, b) =>
        Number(b.allDay) - Number(a.allDay) ||
        a.start.getTime() - b.start.getTime(),
    );
}

export type PositionedEvent = {
  event: CalendarEvent;
  top: number;
  height: number;
  column: number;
  columns: number;
};

export function layoutDay(events: CalendarEvent[], day: Date) {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);
  const items = events
    .filter((event) => !event.allDay && occursOn(event, day))
    .map((event) => {
      const start = Math.max(event.start.getTime(), dayStart.getTime());
      const end = Math.min(event.end.getTime(), dayEnd.getTime());
      const top = Math.round((start - dayStart.getTime()) / minute);
      const height = Math.max(Math.round((end - start) / minute), 15);
      return { event, top, bottom: top + height };
    })
    .sort((a, b) => a.top - b.top || b.bottom - a.bottom);

  const result: PositionedEvent[] = [];
  let group: PositionedEvent[] = [];
  let columnsEnd: number[] = [];
  let groupEnd = -1;

  const closeGroup = () => {
    for (const item of group) item.columns = columnsEnd.length;
    group = [];
    columnsEnd = [];
  };

  for (const item of items) {
    if (item.top >= groupEnd) closeGroup();
    let column = columnsEnd.findIndex((end) => end <= item.top);
    if (column === -1) {
      column = columnsEnd.length;
      columnsEnd.push(item.bottom);
    } else {
      columnsEnd[column] = item.bottom;
    }
    const positioned: PositionedEvent = {
      event: item.event,
      top: item.top,
      height: item.bottom - item.top,
      column,
      columns: 1,
    };
    group.push(positioned);
    result.push(positioned);
    groupEnd = Math.max(groupEnd, item.bottom);
  }
  closeGroup();

  return result;
}
