import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import { Skeleton, SkeletonLine } from "@/shared/components/atoms/skeleton";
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

export function StatusLabelSkeleton() {
  return (
    <View style={styles.label}>
      <Skeleton width={15} height={15} radius={4} />
      <SkeletonLine variant="subheadline" width={72} />
      <SkeletonLine variant="subheadline" width={12} />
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
