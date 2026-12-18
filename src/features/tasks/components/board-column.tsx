import { SymbolView } from "expo-symbols";
import { type ComponentRef, memo, type ReactNode, type Ref } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { FadeIn, type SharedValue } from "react-native-reanimated";
import { Skeleton } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { cardGap } from "../helpers/board-dnd";
import { surfaces } from "../helpers/meta";
import { useLongPressDrag } from "../helpers/use-long-press-drag";
import type { Task, TaskColumn, TaskStatus } from "../types";
import { BoardCard, BoardCardSkeleton } from "./board-card";
import { cardLayout, DraggableCard, type DragStart } from "./draggable-card";
import { StatusLabel, StatusLabelSkeleton } from "./status-label";

type BoardColumnProps = {
  column: TaskColumn;
  tasks: Task[];
  width: number;
  height: number;
  activeId: string | null;
  activeTask: Task | null;
  slotIndex: number;
  settledId: string | null;
  dragging: boolean;
  fingerX: SharedValue<number>;
  fingerY: SharedValue<number>;
  listRef: Ref<ComponentRef<typeof ScrollView>>;
  slotRef?: Ref<ComponentRef<typeof View>>;
  onListScroll: (status: TaskStatus, y: number) => void;
  onListSize: (status: TaskStatus, content: number, viewport: number) => void;
  onMeasure: (id: string, width: number, height: number) => void;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onCreate: (status: TaskStatus) => void;
  onDragStart: (start: DragStart) => void;
  onDragEnd: () => void;
  placeholder: boolean;
  onColumnDragStart: (
    column: TaskColumn,
    offsetX: number,
    offsetY: number,
  ) => void;
};

export const BoardColumn = memo(function BoardColumn({
  column,
  tasks,
  width,
  height,
  activeId,
  activeTask,
  slotIndex,
  settledId,
  dragging,
  fingerX,
  fingerY,
  listRef,
  slotRef,
  onListScroll,
  onListSize,
  onMeasure,
  onOpen,
  onToggle,
  onCreate,
  onDragStart,
  onDragEnd,
  placeholder,
  onColumnDragStart,
}: BoardColumnProps) {
  const { colors, scheme } = useTheme();
  const status = column.id;
  const headerPan = useLongPressDrag({
    fingerX,
    fingerY,
    onStart: (offsetX, offsetY) =>
      onColumnDragStart(column, offsetX + spacing[2], offsetY + spacing[2]),
    onEnd: onDragEnd,
  });
  const nodes: ReactNode[] = [];
  const slot = activeTask ? (
    <Animated.View
      key="drop-slot"
      ref={slotRef}
      layout={cardLayout}
      entering={FadeIn.duration(150)}
      pointerEvents="none"
    >
      <View style={styles.slot}>
        <BoardCard task={activeTask} onOpen={() => {}} onToggle={() => {}} />
      </View>
    </Animated.View>
  ) : null;

  let visible = 0;
  for (const task of tasks) {
    const active = task.id === activeId;
    if (!active) {
      if (visible === slotIndex) nodes.push(slot);
      visible += 1;
    }
    nodes.push(
      <DraggableCard
        key={task.id}
        task={task}
        active={active}
        settling={task.id === settledId}
        fingerX={fingerX}
        fingerY={fingerY}
        onMeasure={onMeasure}
        onOpen={() => onOpen(task.id)}
        onToggle={() => onToggle(task.id)}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      />,
    );
  }
  if (slotIndex >= visible && slotIndex >= 0) nodes.push(slot);

  return (
    <View
      style={[
        styles.column,
        {
          width,
          height,
          backgroundColor: placeholder
            ? withAlpha(colors.primary, scheme === "dark" ? 0.1 : 0.06)
            : surfaces[scheme].column,
          borderColor: placeholder
            ? withAlpha(colors.primary, 0.25)
            : "transparent",
        },
      ]}
    >
      <GestureDetector gesture={headerPan}>
        <View style={[styles.header, placeholder && styles.hidden]}>
          <StatusLabel column={column} count={tasks.length} />
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ajouter une tâche"
              hitSlop={spacing[2]}
              onPress={() => onCreate(status)}
            >
              <SymbolView
                name={{ ios: "plus", android: "add" }}
                size={16}
                tintColor={colors.mutedForeground}
              />
            </Pressable>
            <SymbolView
              name={{ ios: "ellipsis", android: "more_horiz" }}
              size={16}
              tintColor={colors.mutedForeground}
            />
          </View>
        </View>
      </GestureDetector>
      <ScrollView
        ref={listRef}
        scrollEnabled={!dragging}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(event) =>
          onListScroll(status, event.nativeEvent.contentOffset.y)
        }
        onLayout={(event) =>
          onListSize(status, -1, event.nativeEvent.layout.height)
        }
        onContentSizeChange={(_, contentHeight) =>
          onListSize(status, contentHeight, -1)
        }
        style={placeholder ? styles.hidden : undefined}
        contentContainerStyle={styles.cards}
      >
        {nodes}
        {tasks.length === 0 && slotIndex < 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => onCreate(status)}
            style={[styles.empty, { borderColor: colors.border }]}
          >
            <EmptyState
              illustration="inbox"
              width={100}
              message="Aucune tâche. Touchez pour en ajouter une."
              style={styles.emptyArt}
            />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => onCreate(status)}
            style={styles.add}
          >
            <SymbolView
              name={{ ios: "plus", android: "add" }}
              size={13}
              tintColor={colors.mutedForeground}
            />
            <ThemedText variant="footnote" tone="muted">
              Ajouter une tâche
            </ThemedText>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
});

const skeletonCards = ["k1", "k2", "k3"];

export function BoardColumnSkeleton({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  const { scheme } = useTheme();

  return (
    <View
      style={[
        styles.column,
        {
          width,
          height,
          backgroundColor: surfaces[scheme].column,
          borderColor: "transparent",
        },
      ]}
    >
      <View style={styles.header}>
        <StatusLabelSkeleton />
        <View style={styles.actions}>
          <Skeleton width={15} height={15} radius={4} />
          <Skeleton width={15} height={15} radius={4} />
        </View>
      </View>
      <View style={styles.cards}>
        {skeletonCards.map((key, index) => (
          <BoardCardSkeleton key={key} index={index} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: {
    opacity: 0,
  },
  column: {
    borderWidth: 2,
    borderStyle: "dashed",
    gap: spacing[1],
    padding: spacing[2],
    paddingBottom: 0,
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[1.5],
    paddingVertical: spacing[1.5],
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
  },
  cards: {
    gap: cardGap,
    paddingBottom: spacing[2],
  },
  slot: {
    opacity: 0.4,
  },
  add: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[2],
  },
  emptyArt: {
    paddingVertical: 0,
  },
  empty: {
    alignItems: "center",
    gap: spacing[1],
    paddingVertical: spacing[4],
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: radius.xl,
  },
});
