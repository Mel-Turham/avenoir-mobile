import { router } from "expo-router";
import type { ReactNode } from "react";

import { ContextMenu } from "@/shared/components/molecules/context-menu";
import { useTheme } from "@/shared/hooks/use-theme";

import type { Category } from "../types";
import {
  type CategoryActions,
  calendarHref,
  categoryMenuItems,
} from "./category-menu";

export function CategoryLink({
  category,
  actions,
  surface = false,
  children,
}: {
  category: Category;
  actions: CategoryActions;
  surface?: boolean;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const items = categoryMenuItems(category, actions);

  return (
    <ContextMenu
      accessibilityLabel={category.name}
      previewBackground={surface ? colors.card : undefined}
      onPress={() => router.push(calendarHref(category))}
      groups={[
        items.filter((item) => !item.destructive),
        items.filter((item) => item.destructive),
      ]}
    >
      {() => children}
    </ContextMenu>
  );
}
