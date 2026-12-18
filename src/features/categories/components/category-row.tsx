import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import { Skeleton, SkeletonLine } from "@/shared/components/atoms/skeleton";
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

export function CategoryRowSkeleton({ index }: { index: number }) {
  const widths = ["46%", "58%", "38%", "52%", "42%"] as const;

  return (
    <View style={styles.row}>
      <View style={styles.mark}>
        <Skeleton
          width={categoryMarkSize}
          height={categoryMarkSize}
          radius={6}
        />
      </View>
      <View style={styles.main}>
        <View style={styles.top}>
          <View style={styles.name}>
            <SkeletonLine width={widths[index % widths.length]} />
          </View>
          <SkeletonLine variant="subheadline" width={44} />
        </View>
        <Skeleton height={4} radius={2} />
        <SkeletonLine variant="caption1" width="72%" />
      </View>
      <Skeleton width={8} height={13} radius={2} />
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
