import { people } from "@/features/home";
import type { SelectOption } from "@/shared/components/molecules/select-menu.types";
import type { Colors } from "@/shared/theme";

import type {
  TaskCategory,
  TaskColumn,
  TaskPriority,
  TaskStatus,
} from "../types";
import {
  categoryMeta,
  categoryOrder,
  columnIcons,
  priorityMeta,
  priorityOrder,
} from "./meta";

export function columnColor(colors: Colors, column: TaskColumn) {
  return column.color === "gray"
    ? colors.mutedForeground
    : colors.system[column.color];
}

export function statusOptions(
  colors: Colors,
  columns: TaskColumn[],
): SelectOption<TaskStatus>[] {
  return columns.map((column) => ({
    value: column.id,
    label: column.label,
    icon: columnIcons[column.icon].glyph,
    color: columnColor(colors, column),
  }));
}

export const noneValue = "none";

export function priorityOptions(colors: Colors): SelectOption<TaskPriority>[] {
  return [
    ...[...priorityOrder].reverse().map(
      (priority): SelectOption<TaskPriority> => ({
        value: priority,
        label: priorityMeta[priority].label,
        icon: { ios: "cellularbars", android: "signal_cellular_alt" },
        variable: priorityMeta[priority].level / 3,
        color: colors.system[priorityMeta[priority].color],
      }),
    ),
  ];
}

export function categoryOptions(colors: Colors): SelectOption<TaskCategory>[] {
  return [
    ...categoryOrder.map(
      (category): SelectOption<TaskCategory> => ({
        value: category,
        label: categoryMeta[category].label,
        icon: { ios: "circle.fill", android: "circle" },
        iconSize: 8,
        color: colors.system[categoryMeta[category].color],
      }),
    ),
  ];
}

export function assigneeOptions(colors: Colors): SelectOption<string>[] {
  return [
    { value: "none", label: "Personne" },
    ...Object.values(people).map((person) => ({
      value: person.id,
      label: person.name,
      initials: person.initials,
      color: colors.system[person.color],
    })),
  ];
}
