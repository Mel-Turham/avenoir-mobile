import type { SystemColor } from "@/shared/theme";

export type TaskStatus = string;

export type ColumnIcon =
  | "todo"
  | "in_progress"
  | "review"
  | "done"
  | "bookmark"
  | "flag"
  | "star"
  | "target"
  | "checklist"
  | "flash";

export type TaskColumn = {
  id: TaskStatus;
  label: string;
  color: SystemColor;
  icon: ColumnIcon;
};

export type TaskPriority = "low" | "medium" | "high";

export type TaskCategory = "design" | "dev" | "client" | "meetings";

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  completed?: boolean;
  dueDate?: Date;
  dueTime?: string;
  categoryId: TaskCategory;
  assigneeId?: string;
  createdById?: string | null;
};

export type TasksLayout = "board" | "list";

export type PeriodFilter = "today" | "week" | "month" | "all";

export type TaskFilters = {
  period: PeriodFilter;
  assignee: string;
  priority: TaskPriority | "all";
};
