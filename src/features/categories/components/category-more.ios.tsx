import { Host } from "@expo/ui";
import { Button, Divider, Image, Menu } from "@expo/ui/swift-ui";
import { accessibilityLabel, frame } from "@expo/ui/swift-ui/modifiers";
import type { SFSymbol } from "expo-symbols";
import { Fragment } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";

import type { Category } from "../types";
import { type CategoryActions, categoryMenuItems } from "./category-menu";

export function CategoryMore({
  category,
  actions,
}: {
  category: Category;
  actions: CategoryActions;
}) {
  const { colors } = useTheme();
  const items = categoryMenuItems(category, actions);

  return (
    <View
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
    >
      <Host style={styles.host}>
        <Menu
          label={
            <Image
              systemName="ellipsis"
              size={17}
              color={colors.mutedForeground}
              modifiers={[
                frame({ width: 32, height: 28 }),
                accessibilityLabel(`Actions pour ${category.name}`),
              ]}
            />
          }
        >
          {items.map((item) => (
            <Fragment key={item.key}>
              {item.destructive ? <Divider /> : null}
              <Button
                label={item.label}
                systemImage={item.icon.ios as SFSymbol}
                role={item.destructive ? "destructive" : "default"}
                onPress={item.onPress}
              />
            </Fragment>
          ))}
        </Menu>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    width: 32,
    height: 28,
  },
});
