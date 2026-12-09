import type { TaskCategory } from "@/features/tasks";

export type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  allDay: boolean;
  start?: string;
  end?: string;
  categoryId: TaskCategory;
  location?: string;
  description?: string;
};
