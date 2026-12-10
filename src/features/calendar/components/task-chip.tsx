import { Pressable, StyleSheet, type ViewStyle } from "react-native";

import type { TimeFormat } from "@/features/settings";
import {
  isTaskCompleted,
  type Task,
  TaskCheck,
  taskStart,
  useTasks,
} from "@/features/tasks";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { formatTime } from "../helpers/dates";

type TaskChipProps = {
  task: Task;
  timeFormat: TimeFormat;
  onOpen: () => void;
  showTime?: boolean;
  style?: ViewStyle;
};

export function TaskChip({
  task,
  timeFormat,
  onOpen,
  showTime = true,
  style,
}: TaskChipProps) {
  const { scheme } = useTheme();
  const { toggleDone } = useTasks();
  const done = isTaskCompleted(task);
  const start = taskStart(task);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={task.title}
      onPress={onOpen}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: groupedFill[scheme] },
        pressed && styles.pressed,
        style,
      ]}
    >
      <TaskCheck
        checked={done}
        size={16}
        label={done ? "Marquer comme à faire" : "Marquer comme terminée"}
        onToggle={() => toggleDone(task.id)}
      />
      <ThemedText
        variant="footnote"
        numberOfLines={1}
        tone={done ? "muted" : "default"}
        style={[styles.title, done && styles.done]}
      >
        {task.title}
      </ThemedText>
      {showTime && start ? (
        <ThemedText variant="caption1" tone="muted" style={styles.time}>
          {formatTime(start, timeFormat)}
        </ThemedText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[2],
    minHeight: 28,
    borderRadius: radius.sm,
    borderCurve: "continuous",
  },
  pressed: {
    opacity: 0.7,
  },
  title: {
    flex: 1,
    fontWeight: "500",
  },
  done: {
    textDecorationLine: "line-through",
  },
  time: {
    fontVariant: ["tabular-nums"],
  },
});
