import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import {
  type Placement,
  placementIn,
  samePlacement,
} from "../helpers/board-dnd";
import { surfaces } from "../helpers/meta";
import { useTasks } from "../providers/tasks-provider";
import type { Task, TaskColumn, TaskStatus } from "../types";
import { BoardCard } from "./board-card";
import { BoardColumn, BoardColumnSkeleton } from "./board-column";
import { cardLayout, type DragStart } from "./draggable-card";
import { StatusLabel } from "./status-label";

const columnGap = 10;
const peek = 44;
const edgeDwell = 220;
const edgeZoneMax = 64;
const edgeZoneRatio = 0.16;
const lockRadius = 28;
const columnTolerance = 16;
const scrollZoneRatio = 0.2;
const scrollSpeed = 10;
const syncDistance = 3;
const cardSpring = { duration: 220, dampingRatio: 1 };
const ghostPreview = 3;

type ColumnDrag = { id: TaskStatus; offsetX: number; offsetY: number };

type ViewRef = ComponentRef<typeof View>;
type ScrollRef = ComponentRef<typeof ScrollView>;

type BoardViewProps = {
  tasks: Task[];
  columns: TaskColumn[];
  height: number;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onMove: (id: string, status: TaskStatus, beforeId: string | null) => void;
  onCreate: (status: TaskStatus) => void;
  onCreateBoard: () => void;
};

export function BoardView({
  tasks,
  columns,
  height,
  onOpen,
  onToggle,
  onMove,
  onCreate,
  onCreateBoard,
}: BoardViewProps) {
  const { colors, scheme, shadows } = useTheme();
  const { moveColumn } = useTasks();
  const boardOrder = columns.map((column) => column.id);
  const { width } = useWindowDimensions();
  const columnWidth = width - spacing[4] * 2 - peek;
  const step = columnWidth + columnGap;
  const edgeZone = Math.min(edgeZoneMax, width * edgeZoneRatio);

  const root = useRef<ViewRef>(null);
  const board = useRef<ScrollRef>(null);
  const lists = useRef(new Map<TaskStatus, ScrollRef | null>());
  const slot = useRef<ViewRef>(null);
  const listOffsets = useRef(new Map<TaskStatus, number>());
  const listSizes = useRef(
    new Map<TaskStatus, { content: number; viewport: number }>(),
  );
  const sizes = useRef(new Map<string, { width: number; height: number }>());
  const scrollX = useRef(0);
  const origin = useRef({ x: 0, y: 0, listTop: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const placementRef = useRef<Placement | null>(null);
  const activeRef = useRef<DragStart | null>(null);
  const edge = useRef<{
    dir: number;
    timer: ReturnType<typeof setTimeout> | null;
  }>({ dir: 0, timer: null });
  const lock = useRef<{ index: number; x: number; y: number } | null>(null);
  const autoScroll = useRef<{ status: TaskStatus; dir: number } | null>(null);
  const frame = useRef(0);
  const tasksRef = useRef(tasks);

  const [active, setActive] = useState<DragStart | null>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [settledId, setSettledId] = useState<string | null>(null);
  const [edgeDir, setEdgeDir] = useState(0);
  const [columnDrag, setColumnDrag] = useState<ColumnDrag | null>(null);
  const [columnTarget, setColumnTarget] = useState(-1);
  const columnDragRef = useRef<ColumnDrag | null>(null);
  const columnTargetRef = useRef(-1);

  const fingerX = useSharedValue(0);
  const fingerY = useSharedValue(0);
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const ghostX = useSharedValue(0);
  const ghostY = useSharedValue(0);
  const lift = useSharedValue(0);
  const tracking = useSharedValue(0);
  const tilt = useSharedValue(2);
  const grow = useSharedValue(0.03);
  const lastX = useSharedValue(0);
  const lastY = useSharedValue(0);

  useEffect(() => {
    tasksRef.current = tasks;
  });

  useEffect(
    () => () => {
      if (edge.current.timer) clearTimeout(edge.current.timer);
      cancelAnimationFrame(frame.current);
    },
    [],
  );

  const columnTasks = (status: TaskStatus) =>
    tasksRef.current.filter((task) => task.status === status);

  function columnAt(x: number, y: number) {
    const top = origin.current.y - columnTolerance;
    const bottom = origin.current.y + height + columnTolerance;
    if (y < top || y > bottom) return -1;
    const local = x - origin.current.x + scrollX.current - spacing[4];
    const index = Math.round((local - columnWidth / 2) / step);
    return Math.min(boardOrder.length - 1, Math.max(0, index));
  }

  function resolvePlacement(x: number, y: number, id: string) {
    const held = lock.current;
    if (held && Math.hypot(x - held.x, y - held.y) > lockRadius) {
      lock.current = null;
    }
    const index = lock.current?.index ?? columnAt(x, y);
    if (index < 0) return null;
    const status = boardOrder[index];
    const localY =
      y - origin.current.listTop + (listOffsets.current.get(status) ?? 0);
    const ids = columnTasks(status)
      .map((task) => task.id)
      .filter((taskId) => taskId !== id);
    const heights = new Map(
      ids.map((taskId) => [taskId, sizes.current.get(taskId)?.height ?? 0]),
    );
    return placementIn(status, ids, heights, localY);
  }

  function columnIndexAt(x: number) {
    const local = x - origin.current.x + scrollX.current - spacing[4];
    const index = Math.round((local - columnWidth / 2) / step);
    return Math.min(boardOrder.length - 1, Math.max(0, index));
  }

  function syncColumn() {
    if (!columnDragRef.current) return;
    const next = columnIndexAt(pointer.current.x);
    if (next !== columnTargetRef.current) {
      columnTargetRef.current = next;
      setColumnTarget(next);
      Haptics.selectionAsync();
    }
  }

  function sync() {
    if (columnDragRef.current) {
      syncColumn();
      return;
    }
    const current = activeRef.current;
    if (!current) return;
    const { x, y } = pointer.current;
    const next = resolvePlacement(x, y, current.task.id);
    if (!samePlacement(placementRef.current, next)) {
      if (next && next.status !== placementRef.current?.status) {
        Haptics.selectionAsync();
      }
      placementRef.current = next;
      setPlacement(next);
    }
  }

  function clearEdge() {
    if (edge.current.timer) clearTimeout(edge.current.timer);
    edge.current = { dir: 0, timer: null };
    setEdgeDir(0);
  }

  function pageBoard(dir: number) {
    const current = Math.round(scrollX.current / step);
    const target = Math.min(boardOrder.length - 1, Math.max(0, current + dir));
    if (target === current) return;
    board.current?.scrollTo({ x: target * step, animated: true });
    scrollX.current = target * step;
    lock.current = { index: target, ...pointer.current };
    sync();
  }

  function armEdge(dir: number) {
    if (edge.current.dir === dir) return;
    if (edge.current.timer) clearTimeout(edge.current.timer);
    edge.current = {
      dir,
      timer: setTimeout(() => {
        edge.current = { dir: 0, timer: null };
        setEdgeDir(0);
        pageBoard(dir);
      }, edgeDwell),
    };
    setEdgeDir(dir);
  }

  function updateEdge(x: number) {
    const max = (boardOrder.length - 1) * step;
    const left = origin.current.x;
    if (x >= left + width - edgeZone && scrollX.current < max - 1) armEdge(1);
    else if (x <= left + edgeZone && scrollX.current > 1) armEdge(-1);
    else clearEdge();
  }

  function runAutoScroll() {
    const state = autoScroll.current;
    if (!state || !activeRef.current) return;
    const list = lists.current.get(state.status);
    const size = listSizes.current.get(state.status);
    const current = listOffsets.current.get(state.status) ?? 0;
    const max = Math.max(0, (size?.content ?? 0) - (size?.viewport ?? 0));
    const next = Math.min(max, Math.max(0, current + state.dir * scrollSpeed));
    if (next !== current) {
      list?.scrollTo({ y: next, animated: false });
      listOffsets.current.set(state.status, next);
      sync();
    }
    frame.current = requestAnimationFrame(runAutoScroll);
  }

  function updateAutoScroll(x: number, y: number) {
    const index = columnAt(x, y);
    const zone = height * scrollZoneRatio;
    const top = origin.current.y;
    const dir =
      index < 0 ? 0 : y < top + zone ? -1 : y > top + height - zone ? 1 : 0;
    const status = boardOrder[index];
    const previous = autoScroll.current;
    if (dir === 0) {
      autoScroll.current = null;
      cancelAnimationFrame(frame.current);
      return;
    }
    autoScroll.current = { status, dir };
    if (!previous) frame.current = requestAnimationFrame(runAutoScroll);
  }

  function onPointer(x: number, y: number) {
    pointer.current = { x, y };
    updateEdge(x);
    if (columnDragRef.current) {
      syncColumn();
      return;
    }
    updateAutoScroll(x, y);
    sync();
  }

  useAnimatedReaction(
    () => ({ x: fingerX.value, y: fingerY.value }),
    (finger) => {
      if (tracking.value === 0) return;
      ghostX.value = finger.x - offsetX.value;
      ghostY.value = finger.y - offsetY.value;
      if (
        Math.abs(finger.x - lastX.value) > syncDistance ||
        Math.abs(finger.y - lastY.value) > syncDistance
      ) {
        lastX.value = finger.x;
        lastY.value = finger.y;
        scheduleOnRN(onPointer, finger.x, finger.y);
      }
    },
  );

  function startColumnDrag(
    column: TaskColumn,
    columnOffsetX: number,
    columnOffsetY: number,
  ) {
    if (activeRef.current || columnDragRef.current) return;
    root.current?.measureInWindow((x: number, y: number) => {
      origin.current = { ...origin.current, x, y };
      const index = boardOrder.indexOf(column.id);
      const drag = {
        id: column.id,
        offsetX: columnOffsetX,
        offsetY: columnOffsetY,
      };
      offsetX.value = columnOffsetX + x;
      offsetY.value = columnOffsetY + y;
      ghostX.value = fingerX.value - offsetX.value;
      ghostY.value = fingerY.value - offsetY.value;
      lastX.value = fingerX.value;
      lastY.value = fingerY.value;
      tilt.value = 1.5;
      grow.value = 0.02;
      tracking.value = 1;
      lift.value = withSpring(1, cardSpring);
      pointer.current = { x: fingerX.value, y: fingerY.value };
      columnDragRef.current = drag;
      columnTargetRef.current = index;
      setColumnDrag(drag);
      setColumnTarget(index);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    });
  }

  function commitColumn() {
    const drag = columnDragRef.current;
    const target = columnTargetRef.current;
    columnDragRef.current = null;
    columnTargetRef.current = -1;
    if (drag && target >= 0 && boardOrder.indexOf(drag.id) !== target) {
      moveColumn(drag.id, target);
    }
    setColumnDrag(null);
    setColumnTarget(-1);
  }

  function startDrag(start: DragStart) {
    if (columnDragRef.current) return;
    const firstList = lists.current.get(boardOrder[0]);
    root.current?.measureInWindow((x: number, y: number) => {
      origin.current = { ...origin.current, x, y };
      firstList?.measureInWindow?.((_lx: number, ly: number) => {
        origin.current.listTop = ly;
      });
      offsetX.value = start.offsetX + x;
      offsetY.value = start.offsetY + y;
      ghostX.value = fingerX.value - offsetX.value;
      ghostY.value = fingerY.value - offsetY.value;
      lastX.value = fingerX.value;
      lastY.value = fingerY.value;
      tilt.value = 2;
      grow.value = 0.03;
      tracking.value = 1;
      lift.value = withSpring(1, cardSpring);
      activeRef.current = start;
      placementRef.current = null;
      lock.current = null;
      pointer.current = { x: fingerX.value, y: fingerY.value };
      setActive(start);
      setPlacement(null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    });
  }

  function commit() {
    const current = activeRef.current;
    const target = placementRef.current;
    activeRef.current = null;
    placementRef.current = null;
    if (current && target) {
      const ids = columnTasks(target.status)
        .map((task) => task.id)
        .filter((id) => id !== current.task.id);
      const origin = columnTasks(current.task.status).findIndex(
        (task) => task.id === current.task.id,
      );
      const unchanged =
        target.status === current.task.status && target.index === origin;
      if (!unchanged) {
        onMove(current.task.id, target.status, ids[target.index] ?? null);
        if (target.status !== current.task.status) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
      setSettledId(current.task.id);
      setTimeout(() => setSettledId(null), 150);
    }
    setActive(null);
    setPlacement(null);
  }

  function land(x: number, y: number) {
    ghostX.value = withSpring(x - origin.current.x, cardSpring);
    ghostY.value = withSpring(y - origin.current.y, cardSpring, (done) => {
      if (done) scheduleOnRN(commit);
    });
    lift.value = withSpring(0, cardSpring);
  }

  function endDrag() {
    tracking.value = 0;
    clearEdge();
    autoScroll.current = null;
    cancelAnimationFrame(frame.current);
    lock.current = null;
    if (columnDragRef.current) {
      const left =
        spacing[4] + columnTargetRef.current * step - scrollX.current;
      ghostX.value = withSpring(left, cardSpring);
      ghostY.value = withSpring(0, cardSpring, (done) => {
        if (done) scheduleOnRN(commitColumn);
      });
      lift.value = withSpring(0, cardSpring);
      return;
    }
    if (!activeRef.current) return;
    const target = slot.current;
    if (!target) {
      lift.value = withTiming(0, { duration: 120 });
      commit();
      return;
    }
    target.measureInWindow((x: number, y: number) => land(x, y));
  }

  const ghostStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: ghostX.value },
      { translateY: ghostY.value },
      { rotate: `${lift.value * tilt.value}deg` },
      { scale: 1 + lift.value * grow.value },
    ],
    shadowOpacity: lift.value * 0.32,
  }));

  const slotFor = (status: TaskStatus, items: Task[]) => {
    if (!active) return -1;
    const originIndex = items.findIndex((task) => task.id === active.task.id);
    const others = items.length - (originIndex >= 0 ? 1 : 0);
    if (placement?.status === status) return Math.min(placement.index, others);
    return originIndex >= 0 && placement === null ? originIndex : -1;
  };

  const activeTask = active
    ? (tasks.find((task) => task.id === active.task.id) ?? active.task)
    : null;
  const ghostWidth = active ? sizes.current.get(active.task.id)?.width : 0;
  const draggedColumn = columnDrag
    ? columns.find((column) => column.id === columnDrag.id)
    : undefined;
  const ordered =
    draggedColumn && columnTarget >= 0
      ? (() => {
          const rest = columns.filter(
            (column) => column.id !== draggedColumn.id,
          );
          rest.splice(columnTarget, 0, draggedColumn);
          return rest;
        })()
      : columns;

  return (
    <View ref={root} style={{ height }}>
      <ScrollView
        ref={board}
        horizontal
        scrollEnabled={active === null && columnDrag === null}
        onScroll={(event) => {
          scrollX.current = event.nativeEvent.contentOffset.x;
        }}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={step}
        contentContainerStyle={styles.board}
      >
        {ordered.map((column) => {
          const status = column.id;
          const items = tasks.filter((task) => task.status === status);
          const slotIndex = slotFor(status, items);

          return (
            <Animated.View key={status} layout={cardLayout}>
              <BoardColumn
                column={column}
                tasks={items}
                width={columnWidth}
                height={height}
                activeId={active?.task.id ?? null}
                activeTask={slotIndex >= 0 ? activeTask : null}
                slotIndex={slotIndex}
                settledId={settledId}
                dragging={active !== null || columnDrag !== null}
                fingerX={fingerX}
                fingerY={fingerY}
                listRef={(node) => {
                  lists.current.set(status, node);
                }}
                slotRef={slotIndex >= 0 ? slot : undefined}
                onListScroll={(key, y) => listOffsets.current.set(key, y)}
                onListSize={(key, content, viewport) => {
                  const previous = listSizes.current.get(key) ?? {
                    content: 0,
                    viewport: 0,
                  };
                  listSizes.current.set(key, {
                    content: content >= 0 ? content : previous.content,
                    viewport: viewport >= 0 ? viewport : previous.viewport,
                  });
                }}
                onMeasure={(id, cardWidth, cardHeight) =>
                  sizes.current.set(id, {
                    width: cardWidth,
                    height: cardHeight,
                  })
                }
                onOpen={onOpen}
                onToggle={onToggle}
                onCreate={onCreate}
                onDragStart={startDrag}
                onDragEnd={endDrag}
                placeholder={columnDrag?.id === status}
                onColumnDragStart={startColumnDrag}
              />
            </Animated.View>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nouveau board"
          onPress={onCreateBoard}
          style={[
            styles.newBoard,
            { width: columnWidth, height, borderColor: colors.border },
          ]}
        >
          <SymbolView
            name={{ ios: "plus", android: "add" }}
            size={18}
            tintColor={colors.mutedForeground}
          />
          <ThemedText
            variant="subheadline"
            tone="muted"
            style={styles.newBoardLabel}
          >
            Nouveau board
          </ThemedText>
        </Pressable>
      </ScrollView>
      {[-1, 1].map((side) => (
        <View
          key={side}
          pointerEvents="none"
          style={[
            styles.edge,
            side < 0 ? styles.edgeLeft : styles.edgeRight,
            {
              opacity: edgeDir === side ? 1 : 0,
              experimental_backgroundImage: `linear-gradient(to ${side < 0 ? "right" : "left"}, ${withAlpha(colors.foreground, 0.1)}, ${withAlpha(colors.foreground, 0)})`,
            },
          ]}
        />
      ))}
      {draggedColumn ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ghost,
            styles.columnGhost,
            {
              width: columnWidth,
              maxHeight: height,
              backgroundColor: surfaces[scheme].column,
              boxShadow: shadows.float,
            },
            ghostStyle,
          ]}
        >
          <View style={styles.columnGhostHeader}>
            <StatusLabel
              column={draggedColumn}
              count={
                tasks.filter((task) => task.status === draggedColumn.id).length
              }
            />
          </View>
          {tasks
            .filter((task) => task.status === draggedColumn.id)
            .slice(0, ghostPreview)
            .map((task) => (
              <BoardCard
                key={task.id}
                task={task}
                onOpen={() => {}}
                onToggle={() => {}}
              />
            ))}
        </Animated.View>
      ) : null}
      {active && activeTask ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ghost,
            {
              width: ghostWidth,
              backgroundColor: surfaces[scheme].card,
              boxShadow: shadows.float,
            },
            ghostStyle,
          ]}
        >
          <BoardCard task={activeTask} onOpen={() => {}} onToggle={() => {}} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const skeletonColumns = ["b1", "b2"];

export function BoardViewSkeleton({ height }: { height: number }) {
  const { width } = useWindowDimensions();
  const columnWidth = width - spacing[4] * 2 - peek;

  return (
    <View style={{ height }}>
      <ScrollView
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.board}
      >
        {skeletonColumns.map((key) => (
          <BoardColumnSkeleton key={key} width={columnWidth} height={height} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    gap: columnGap,
    paddingHorizontal: spacing[4],
  },
  edge: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 64,
  },
  edgeLeft: {
    left: 0,
  },
  edgeRight: {
    right: 0,
  },
  newBoard: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[1.5],
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  newBoardLabel: {
    fontWeight: "600",
  },
  columnGhost: {
    gap: spacing[2],
    padding: spacing[2],
    overflow: "hidden",
    borderRadius: radius["2xl"],
  },
  columnGhostHeader: {
    paddingHorizontal: spacing[1.5],
    paddingVertical: spacing[1.5],
  },
  ghost: {
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
});
