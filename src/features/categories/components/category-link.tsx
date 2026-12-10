import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable } from "react-native";

import type { Category } from "../types";
import { type CategoryActions, calendarHref } from "./category-menu";

export function CategoryLink({
  category,
  children,
}: {
  category: Category;
  actions: CategoryActions;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push(calendarHref(category))}
    >
      {children}
    </Pressable>
  );
}
