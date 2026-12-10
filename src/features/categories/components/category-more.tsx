import { View } from "react-native";

import { ActionMenu } from "@/shared/components/molecules/action-menu";

import type { Category } from "../types";
import { type CategoryActions, categoryMenuItems } from "./category-menu";

export function CategoryMore({
  category,
  actions,
}: {
  category: Category;
  actions: CategoryActions;
}) {
  return (
    <View
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
    >
      <ActionMenu
        accessibilityLabel={`Actions pour ${category.name}`}
        items={categoryMenuItems(category, actions)}
      />
    </View>
  );
}
