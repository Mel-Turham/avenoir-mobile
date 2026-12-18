import { router, Stack } from "expo-router";
import { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";

import { BoardView, BoardViewSkeleton } from "../components/board-view";
import { defaultFilters, FilterBar } from "../components/filter-bar";
import { ListView, ListViewSkeleton } from "../components/list-view";
import { isInPeriod, isOverdue } from "../helpers/dates";
import { isTaskCompleted } from "../helpers/meta";
import { useTasks } from "../providers/tasks-provider";
import type { TaskFilters, TaskStatus, TasksLayout } from "../types";

const collapsedHeader = 52;
const tabBar = 64;
const filterHeight = 62;

export function TasksView() {
  const { loading, reload } = useFirstLoad("tasks");
  const refresh = usePullRefresh(reload);
  const { colors } = useTheme();
  const { tasks, columns, toggleDone, postpone, remove, move } = useTasks();
  const icons = useMaterialIcons(
    { search: "search", more: "more_vert", add: "add" },
    colors.foreground,
  );
  const ios = Platform.OS === "ios";
  const [layout, setLayout] = useState<TasksLayout>("board");
  const [filters, setFilters] = useState<TaskFilters>(defaultFilters);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [boardTop, setBoardTop] = useState(0);
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const boardHeight = Math.max(
    320,
    height -
      insets.top -
      collapsedHeader -
      boardTop -
      filterHeight -
      insets.bottom -
      tabBar,
  );

  const visible = tasks.filter(
    (task) =>
      isInPeriod(task.dueDate, filters.period) &&
      (filters.assignee === "all" || task.assigneeId === filters.assignee) &&
      (filters.priority === "all" || task.priority === filters.priority),
  );
  const overdue = tasks.filter(
    (task) => !isTaskCompleted(task) && isOverdue(task.dueDate),
  ).length;

  function open(id: string) {
    router.push({ pathname: "/tasks/[id]", params: { id } });
  }

  function create(status?: TaskStatus) {
    router.push({ pathname: "/tasks/new", params: status ? { status } : {} });
  }

  function createBoard() {
    router.push("/tasks/new-board");
  }

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={ios ? "magnifyingglass" : icons.search}
          accessibilityLabel="Rechercher"
        />
        <Stack.Toolbar.Menu
          icon={ios ? "ellipsis" : icons.more}
          accessibilityLabel="Plus d’options"
        >
          <Stack.Toolbar.MenuAction
            icon="rectangle.stack.badge.plus"
            onPress={createBoard}
          >
            Nouveau board
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Button
          icon={ios ? "plus" : icons.add}
          accessibilityLabel="Nouvelle tâche"
          variant="prominent"
          tintColor={colors.primary}
          separateBackground
          onPress={() => create()}
        />
      </Stack.Toolbar>
      <ScrollView
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
      >
        <View style={styles.padded}>
          <ThemedText variant="footnote" tone="muted">
            {tasks.length} tâches · {overdue} en retard
          </ThemedText>
          <SegmentedControl
            value={layout}
            onChange={setLayout}
            options={[
              { value: "board", label: "Kanban" },
              { value: "list", label: "Liste" },
            ]}
          />
        </View>
        <View onLayout={(event) => setBoardTop(event.nativeEvent.layout.y)}>
          <FilterBar filters={filters} onChange={setFilters} />
        </View>
        {loading ? (
          layout === "board" ? (
            <BoardViewSkeleton height={boardHeight} />
          ) : (
            <ListViewSkeleton />
          )
        ) : layout === "board" ? (
          <BoardView
            tasks={visible}
            columns={columns}
            onCreateBoard={createBoard}
            onOpen={open}
            onToggle={toggleDone}
            onCreate={create}
            height={boardHeight}
            onMove={move}
          />
        ) : (
          <ListView
            tasks={visible}
            onOpen={open}
            onToggle={toggleDone}
            onPostpone={postpone}
            onDelete={setPendingDelete}
          />
        )}
      </ScrollView>
      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Supprimer la tâche ?"
        message="Cette action est définitive."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (pendingDelete) remove(pendingDelete);
          setPendingDelete(null);
        }}
        onDismiss={() => setPendingDelete(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[4],
    paddingBottom: screenBottom,
  },
  padded: {
    gap: spacing[3],
    paddingHorizontal: spacing[4],
  },
});
