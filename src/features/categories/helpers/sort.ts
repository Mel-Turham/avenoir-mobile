import type { Category } from "../types";
import type { CategoryStats } from "./stats";

export type CategorySortKey = "name" | "upcoming" | "week" | "tasks";
export type SortDirection = "asc" | "desc";

export const sortLabels: Record<CategorySortKey, string> = {
  name: "Nom",
  upcoming: "Événements à venir",
  week: "Temps planifié",
  tasks: "Tâches ouvertes",
};

export function sortCategories(
  categories: Category[],
  statsOf: (category: Category) => CategoryStats,
  key: CategorySortKey,
  dir: SortDirection,
) {
  const sign = dir === "asc" ? 1 : -1;
  const value = (category: Category) => {
    const stats = statsOf(category);
    if (key === "upcoming") return stats.upcoming;
    if (key === "week") return stats.weekMinutes;
    return stats.openTasks;
  };
  return [...categories].sort((a, b) =>
    key === "name"
      ? sign * a.name.localeCompare(b.name, "fr")
      : sign * (value(a) - value(b)) || a.name.localeCompare(b.name, "fr"),
  );
}
