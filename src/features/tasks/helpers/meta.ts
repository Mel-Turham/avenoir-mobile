import type { SystemColor } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import type {
  ColumnIcon,
  Task,
  TaskCategory,
  TaskColumn,
  TaskPriority,
  TaskStatus,
} from "../types";

export const columnIcons: Record<ColumnIcon, { label: string; glyph: Glyph }> =
  {
    todo: {
      label: "À faire",
      glyph: { ios: "circle.dashed", android: "radio_button_unchecked" },
    },
    in_progress: {
      label: "En cours",
      glyph: { ios: "circle.lefthalf.filled", android: "contrast" },
    },
    review: {
      label: "En revue",
      glyph: {
        ios: "smallcircle.filled.circle",
        android: "radio_button_checked",
      },
    },
    done: {
      label: "Terminé",
      glyph: { ios: "checkmark.circle.fill", android: "check_circle" },
    },
    bookmark: {
      label: "Signet",
      glyph: { ios: "bookmark.fill", android: "bookmark" },
    },
    flag: { label: "Drapeau", glyph: { ios: "flag.fill", android: "flag" } },
    star: { label: "Étoile", glyph: { ios: "star.fill", android: "star" } },
    target: { label: "Cible", glyph: { ios: "scope", android: "adjust" } },
    checklist: {
      label: "Checklist",
      glyph: { ios: "checklist", android: "checklist" },
    },
    flash: { label: "Priorité", glyph: { ios: "bolt.fill", android: "bolt" } },
  };

export const columnIconOrder = Object.keys(columnIcons) as ColumnIcon[];

export const columnColors: SystemColor[] = [
  "gray",
  "blue",
  "purple",
  "pink",
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "indigo",
];

export const defaultColumns: TaskColumn[] = [
  { id: "todo", label: "À faire", color: "gray", icon: "todo" },
  { id: "in_progress", label: "En cours", color: "blue", icon: "in_progress" },
  { id: "review", label: "En revue", color: "purple", icon: "review" },
  { id: "done", label: "Terminé", color: "green", icon: "done" },
];

const fallbackColumn: TaskColumn = {
  id: "",
  label: "Sans board",
  color: "gray",
  icon: "todo",
};

export function isTaskCompleted(task: Task) {
  return task.completed ?? task.status === "done";
}

export function columnOf(columns: TaskColumn[], status: TaskStatus) {
  return (
    columns.find((column) => column.id === status) ?? {
      ...fallbackColumn,
      id: status,
    }
  );
}

const listFirst: TaskStatus[] = ["in_progress", "review"];

export function listOrder(columns: TaskColumn[]) {
  const ids = columns.map((column) => column.id);
  const first = listFirst.filter((id) => ids.includes(id));
  const rest = ids.filter((id) => !first.includes(id) && id !== "done");
  return [...first, ...rest, ...(ids.includes("done") ? ["done"] : [])];
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export const priorityOrder: TaskPriority[] = ["low", "medium", "high"];

export const priorityMeta: Record<
  TaskPriority,
  { label: string; level: number; color: SystemColor }
> = {
  low: { label: "Basse", level: 1, color: "gray" },
  medium: { label: "Moyenne", level: 2, color: "orange" },
  high: { label: "Haute", level: 3, color: "red" },
};

export const categoryOrder: TaskCategory[] = [
  "design",
  "dev",
  "client",
  "meetings",
];

export const categoryMeta: Record<
  TaskCategory,
  { label: string; color: SystemColor }
> = {
  design: { label: "Design", color: "indigo" },
  dev: { label: "Développement", color: "green" },
  client: { label: "Client", color: "orange" },
  meetings: { label: "Réunions", color: "blue" },
};

export const surfaces = {
  light: {
    column: "#F2F2F7",
    card: "#FFFFFF",
    sheet: "#F2F2F7",
    group: "#FFFFFF",
  },
  dark: {
    column: "#1F1F22",
    card: "#2C2C2F",
    sheet: "#1C1C1E",
    group: "#2C2C2E",
  },
} as const;
