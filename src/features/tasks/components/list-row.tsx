import { Pressable, StyleSheet, View } from "react-native";
import {
  SkeletonCircle,
  SkeletonLine,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { isTaskCompleted } from "../helpers/meta";
import type { Task } from "../types";
import { TaskAssignee } from "./task-assignee";
import { TaskCheck } from "./task-check";
import { TaskMeta, TaskMetaSkeleton } from "./task-meta";

type ListRowProps = {
  task: Task;
  onOpen?: () => void;
  onToggle?: () => void;
};

export function ListRow({ task, onOpen, onToggle }: ListRowProps) {
  const { colors } = useTheme();
  const done = isTaskCompleted(task);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onOpen}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.card },
        pressed && onOpen ? { backgroundColor: colors.muted } : null,
      ]}
    >
      <TaskCheck
        checked={done}
        label={task.title}
        onToggle={onToggle ?? (() => {})}
        size={22}
      />
      <View style={styles.text}>
        <ThemedText
          variant="subheadline"
          numberOfLines={1}
          tone={done ? "muted" : "default"}
          style={[styles.title, done && styles.struck]}
        >
          {task.title}
        </ThemedText>
        <TaskMeta task={task} />
      </View>
      <TaskAssignee assignee={task.assigneeId} size={26} />
    </Pressable>
  );
}

const rowWidths = ["62%", "48%", "70%", "54%"] as const;

export function ListRowSkeleton({ index }: { index: number }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
      <SkeletonCircle size={22} />
      <View style={styles.text}>
        <SkeletonLine
          variant="subheadline"
          width={rowWidths[index % rowWidths.length]}
        />
        <TaskMetaSkeleton />
      </View>
      <SkeletonCircle size={26} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
  },
  text: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontWeight: "500",
  },
  struck: {
    textDecorationLine: "line-through",
  },
});
