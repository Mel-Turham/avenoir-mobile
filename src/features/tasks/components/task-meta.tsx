import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { categoryOf } from "@/features/categories";
import { Skeleton, SkeletonLine } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { formatDue, isOverdue } from "../helpers/dates";
import { isTaskCompleted } from "../helpers/meta";
import type { Task } from "../types";
import { PriorityBars } from "./priority-bars";

export function TaskMeta({
  task,
  pill = false,
}: {
  task: Task;
  pill?: boolean;
}) {
  const { colors, scheme } = useTheme();
  const category = categoryOf(task.categoryId);
  const overdue = !isTaskCompleted(task) && isOverdue(task.dueDate);
  const dueColor = overdue ? colors.destructive : colors.mutedForeground;

  return (
    <View style={styles.meta}>
      <View
        style={[
          styles.category,
          pill && styles.pill,
          pill && {
            backgroundColor: withAlpha(
              colors.mutedForeground,
              scheme === "dark" ? 0.22 : 0.12,
            ),
          },
        ]}
      >
        <View
          style={[
            styles.dot,
            { backgroundColor: colors.system[category.color] },
          ]}
        />
        <ThemedText variant="caption2" tone="muted">
          {category.name}
        </ThemedText>
      </View>
      <PriorityBars priority={task.priority} />
      {task.dueDate ? (
        <View style={styles.due}>
          <SymbolView
            name={{ ios: "clock", android: "schedule" }}
            size={11}
            tintColor={dueColor}
          />
          <ThemedText variant="caption2" style={{ color: dueColor }}>
            {formatDue(task.dueDate)}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

export function TaskMetaSkeleton({ pill = false }: { pill?: boolean }) {
  return (
    <View style={styles.meta}>
      {pill ? (
        <Skeleton width={72} height={18} radius={radius.full} />
      ) : (
        <SkeletonLine variant="caption2" width={64} />
      )}
      <Skeleton width={14} height={10} radius={2} />
      <SkeletonLine variant="caption2" width={44} />
    </View>
  );
}

const styles = StyleSheet.create({
  meta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  category: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  pill: {
    paddingHorizontal: spacing[1.5],
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  due: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
});
