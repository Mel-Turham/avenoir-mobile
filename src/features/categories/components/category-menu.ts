import { router } from "expo-router";

import type { ActionMenuItem } from "@/shared/components/molecules/action-menu.types";

import type { Category } from "../types";

export type CategoryActions = {
  canManage: boolean;
  onEdit: (category: Category) => void;
  onDuplicate: (category: Category) => void;
  onDelete: (category: Category) => void;
};

export function calendarHref(category: Category) {
  return {
    pathname: "/home/calendar",
    params: { category: category.id },
  } as const;
}

export function categoryMenuItems(
  category: Category,
  actions: CategoryActions,
): ActionMenuItem[] {
  const view: ActionMenuItem = {
    key: "calendar",
    label: "Voir dans le calendrier",
    icon: { ios: "calendar", android: "calendar_today" },
    onPress: () => router.push(calendarHref(category)),
  };
  if (!actions.canManage) return [view];
  return [
    {
      key: "edit",
      label: "Modifier",
      icon: { ios: "pencil", android: "edit" },
      onPress: () => actions.onEdit(category),
    },
    {
      key: "duplicate",
      label: "Dupliquer",
      icon: { ios: "square.on.square", android: "content_copy" },
      onPress: () => actions.onDuplicate(category),
    },
    view,
    {
      key: "delete",
      label: "Supprimer",
      icon: { ios: "trash", android: "delete" },
      destructive: true,
      onPress: () => actions.onDelete(category),
    },
  ];
}
