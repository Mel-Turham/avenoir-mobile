import type { CategoryIcon } from "../helpers/icons";

export type { CategoryIcon };

export type CategoryColor =
  | "blue"
  | "purple"
  | "green"
  | "yellow"
  | "orange"
  | "pink"
  | "cyan"
  | "gray";

export type Category = {
  id: string;
  name: string;
  color: CategoryColor;
  icon: CategoryIcon;
  description?: string;
};

export type CategoryInput = Omit<Category, "id">;

export type CategoryRemoval = {
  fallbackCategoryId: string | null;
  movedTasks: number;
  movedEvents: number;
};
