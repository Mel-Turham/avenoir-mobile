import { Pressable, StyleSheet, View } from "react-native";
import {
  SkeletonCircle,
  SkeletonLine,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { isTaskCompleted, surfaces } from "../helpers/meta";
import type { Task } from "../types";
import { TaskAssignee } from "./task-assignee";
import { TaskCheck } from "./task-check";
import { TaskMeta, TaskMetaSkeleton } from "./task-meta";

type BoardCardProps = {
  task: Task;
  onOpen: () => void;
  onToggle: () => void;
};

export function BoardCard({ task, onOpen, onToggle }: BoardCardProps) {
  const { scheme, shadows } = useTheme();
  const done = isTaskCompleted(task);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onOpen}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: surfaces[scheme].card,
          boxShadow: scheme === "light" ? shadows.card : undefined,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.head}>
        <TaskCheck checked={done} label={task.title} onToggle={onToggle} />
        <ThemedText
          variant="subheadline"
          numberOfLines={2}
          tone={done ? "muted" : "default"}
          style={[styles.title, done && styles.struck]}
        >
          {task.title}
        </ThemedText>
      </View>
      {task.description ? (
        <ThemedText
          variant="footnote"
          tone="muted"
          numberOfLines={2}
          style={styles.indent}
        >
          {task.description}
        </ThemedText>
      ) : null}
      <View style={[styles.foot, styles.indent]}>
        <View style={styles.flex}>
          <TaskMeta task={task} pill />
        </View>
        <TaskAssignee assignee={task.assigneeId} />
      </View>
    </Pressable>
  );
}

const cardWidths = ["78%", "64%", "84%"] as const;

export function BoardCardSkeleton({ index }: { index: number }) {
  const { scheme, shadows } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: surfaces[scheme].card,
          boxShadow: scheme === "light" ? shadows.card : undefined,
        },
      ]}
    >
      <View style={styles.head}>
        <SkeletonCircle size={20} />
        <View style={styles.title}>
          <SkeletonLine
            variant="subheadline"
            width={cardWidths[index % cardWidths.length]}
          />
        </View>
      </View>
      <View style={styles.indent}>
        <SkeletonLine variant="footnote" width="88%" />
      </View>
      <View style={[styles.foot, styles.indent]}>
        <View style={styles.flex}>
          <TaskMetaSkeleton pill />
        </View>
        <SkeletonCircle size={22} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[1.5],
    padding: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  pressed: {
    opacity: 0.7,
  },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  title: {
    flex: 1,
    fontWeight: "600",
  },
  struck: {
    textDecorationLine: "line-through",
  },
  indent: {
    marginLeft: 28,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[1],
  },
  flex: {
    flex: 1,
  },
});
