import { useMemo } from "react";

import { members, useEvents } from "@/features/calendar";
import { categoryOf } from "@/features/categories";
import { useSettings } from "@/features/settings";
import { isTaskCompleted, useTasks } from "@/features/tasks";

import { computeActivity } from "../helpers/member-stats";

const me = members[0];

export function useMyActivity() {
  const { events } = useEvents();
  const { tasks } = useTasks();
  const { settings } = useSettings();
  const now = useMemo(() => new Date(), []);

  const stats = useMemo(
    () =>
      computeActivity({
        now,
        weekStartsOn: settings.weekStartsOn,
        events: events
          .filter((event) => event.attendeeIds.includes(me.id))
          .map((event) => ({
            id: event.id,
            title: event.title,
            start: event.start,
            end: event.end,
            allDay: event.allDay,
            status: event.status,
            color: categoryOf(event.categoryId).color,
            categoryName: categoryOf(event.categoryId).name,
            location: event.location,
            description: event.description,
            attendees: event.attendeeIds
              .filter((id) => id !== me.id)
              .map(
                (id) => members.find((member) => member.id === id)?.name ?? id,
              ),
          })),
        tasks: tasks
          .filter((task) => !task.assigneeId || task.assigneeId === me.initials)
          .map((task) => ({
            id: task.id,
            title: task.title,
            done: isTaskCompleted(task),
            priority: task.priority,
            dueDate: task.dueDate,
            color: categoryOf(task.categoryId).color,
            categoryName: categoryOf(task.categoryId).name,
            description: task.description,
          })),
      }),
    [events, tasks, now, settings.weekStartsOn],
  );

  return { stats, now };
}
