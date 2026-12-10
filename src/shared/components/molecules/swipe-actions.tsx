import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

const actionWidth = 82;

export type SwipeAction = {
  key: string;
  label: string;
  icon: Glyph;
  color: string;
  onPress: () => void;
};

export function SwipeActions({
  actions,
  children,
}: {
  actions: SwipeAction[];
  children: ReactNode;
}) {
  const { colors } = useTheme();

  return (
    <ReanimatedSwipeable
      friction={1.6}
      rightThreshold={actionWidth / 2}
      overshootRight={false}
      renderRightActions={(_progress, _translation, methods) => (
        <View style={styles.actions}>
          {actions.map((action) => (
            <Pressable
              key={action.key}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={() => {
                methods.close();
                action.onPress();
              }}
              style={[styles.action, { backgroundColor: action.color }]}
            >
              <SymbolView
                name={action.icon}
                size={19}
                tintColor={colors.primaryForeground}
              />
              <ThemedText
                variant="caption1"
                style={[styles.label, { color: colors.primaryForeground }]}
              >
                {action.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      )}
    >
      {children}
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
  },
  action: {
    width: actionWidth,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[1],
  },
  label: {
    fontWeight: "500",
  },
});
