import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

export function Badge({ label, color }: { label: string; color: string }) {
  return (
    <View
      accessibilityLabel={label}
      style={[styles.badge, { backgroundColor: withAlpha(color, 0.14) }]}
    >
      <ThemedText variant="caption2" style={[styles.text, { color }]}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing[1.5],
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  text: {
    fontWeight: "600",
  },
});
