import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { type CategoryStats, formatDuration } from "../helpers/stats";
import type { Category } from "../types";
import { CategoryMark, categoryMarkSize } from "./category-mark";

export function CategoryRow({
  category,
  stats,
}: {
  category: Category;
  stats: CategoryStats;
}) {
  const { colors, scheme } = useTheme();
  const accent = colors.system[category.color];
  const plural = (count: number, word: string) =>
    `${count} ${word}${count > 1 ? "s" : ""}`;

  return (
    <View style={styles.row}>
      <View style={styles.mark}>
        <CategoryMark category={category} />
      </View>
      <View style={styles.main}>
        <View style={styles.top}>
          <ThemedText variant="body" numberOfLines={1} style={styles.name}>
            {category.name}
          </ThemedText>
          <ThemedText
            variant="subheadline"
            tone="muted"
            style={styles.duration}
          >
            {formatDuration(stats.weekMinutes)}
          </ThemedText>
        </View>
        <View style={[styles.track, { backgroundColor: groupedFill[scheme] }]}>
          <View
            style={[
              styles.fill,
              { width: `${stats.share}%`, backgroundColor: accent },
            ]}
          />
        </View>
        <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
          {`${stats.share} % · ${plural(stats.weekEvents, "événement")} · ${plural(stats.openTasks, "tâche")} ouverte${stats.openTasks > 1 ? "s" : ""}`}
        </ThemedText>
      </View>
      <SymbolView
        name={{ ios: "chevron.right", android: "chevron_right" }}
        size={13}
        weight="semibold"
        tintColor={colors.mutedForeground}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  mark: {
    width: categoryMarkSize + 2,
    alignSelf: "flex-start",
    paddingTop: 1,
    alignItems: "center",
  },
  main: {
    flex: 1,
    gap: 6,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  name: {
    flex: 1,
    fontWeight: "600",
  },
  duration: {
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: 4,
    borderRadius: 2,
  },
});
