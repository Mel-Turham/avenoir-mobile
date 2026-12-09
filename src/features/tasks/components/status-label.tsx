import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { columnIcons } from "../helpers/meta";
import { columnColor } from "../helpers/options";
import type { TaskColumn } from "../types";

export function StatusLabel({
  column,
  count,
}: {
  column: TaskColumn;
  count: number;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.label}>
      <SymbolView
        name={columnIcons[column.icon].glyph}
        size={15}
        tintColor={columnColor(colors, column)}
      />
      <ThemedText variant="subheadline" style={styles.text}>
        {column.label}
      </ThemedText>
      <ThemedText variant="subheadline" tone="muted">
        {count}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  text: {
    fontWeight: "600",
  },
});
