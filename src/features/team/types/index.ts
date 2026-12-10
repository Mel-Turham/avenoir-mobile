import type { SystemColor } from "@/shared/theme";

export type TaskPriority = "low" | "medium" | "high";

export type ActivityEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  status: string;
  color: SystemColor;
  categoryName: string;
  location?: string;
  description?: string;
  attendees: string[];
};

export type ActivityTask = {
  id: string;
  title: string;
  done: boolean;
  priority: TaskPriority;
  dueDate?: Date;
  color: SystemColor;
  categoryName: string;
  description?: string;
};

export type Achievement =
  | {
      kind: "event";
      key: string;
      id: string;
      title: string;
      date: Date;
      end: Date;
      allDay: boolean;
      minutes: number;
      color: SystemColor;
      categoryName: string;
      location?: string;
      description?: string;
      attendees: string[];
    }
  | {
      kind: "task";
      key: string;
      id: string;
      title: string;
      date?: Date;
      priority: TaskPriority;
      color: SystemColor;
      categoryName: string;
      description?: string;
    };

export type ActivityStats = {
  weekDays: Date[];
  dailyMinutes: number[];
  spentMinutes: number;
  heldEvents: number;
  doneTasks: number;
  totalTasks: number;
  completion: number;
  overdue: number;
  dueThisWeek: number;
  doneThisWeek: number;
  byPriority: { priority: TaskPriority; done: number; total: number }[];
  achievements: Achievement[];
};
