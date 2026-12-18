import { Pressable, StyleSheet, View } from "react-native";

import { IconTile } from "@/shared/components/atoms/icon-tile";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, type SystemColor, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

export type QuickAction = {
  key: string;
  label: string;
  icon: Glyph;
  color: SystemColor;
  onPress: () => void;
};

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <ThemedText variant="headline" accessibilityRole="header">
        Actions rapides
      </ThemedText>
      <View style={styles.row}>
        {actions.map((action) => (
          <Pressable
            key={action.key}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            style={({ pressed }) => [styles.slot, pressed && styles.pressed]}
          >
            <Surface radius={radius["2xl"]} style={styles.tile}>
              <IconTile
                icon={action.icon}
                color={colors.system[action.color]}
                size={36}
              />
              <ThemedText variant="caption1" numberOfLines={1}>
                {action.label}
              </ThemedText>
            </Surface>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing[3],
  },
  row: {
    flexDirection: "row",
    gap: spacing[2],
  },
  slot: {
    flex: 1,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  tile: {
    alignItems: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
  },
});
