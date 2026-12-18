import { StyleSheet, View } from "react-native";
import { EmptyState } from "@/shared/components/molecules/empty-state";

import { Surface } from "@/shared/components/molecules/surface";
import { SwipeActions } from "@/shared/components/molecules/swipe-actions";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { columnOf, listOrder } from "../helpers/meta";
import { useTasks } from "../providers/tasks-provider";
import type { Task } from "../types";
import { ListRow, ListRowSkeleton } from "./list-row";
import { StatusLabel, StatusLabelSkeleton } from "./status-label";

type ListViewProps = {
  tasks: Task[];
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  onPostpone: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ListView({
  tasks,
  onOpen,
  onToggle,
  onPostpone,
  onDelete,
}: ListViewProps) {
  const { colors } = useTheme();
  const { columns } = useTasks();

  if (tasks.length === 0) {
    return (
      <EmptyState
        illustration="done"
        title="Aucune tâche"
        message="Aucune tâche ne correspond à ces filtres."
      />
    );
  }

  return (
    <View style={styles.list}>
      {listOrder(columns).map((status) => {
        const items = tasks.filter((task) => task.status === status);
        if (items.length === 0) return null;

        return (
          <View key={status} style={styles.section}>
            <View style={styles.label}>
              <StatusLabel
                column={columnOf(columns, status)}
                count={items.length}
              />
            </View>
            <Surface radius={radius["2xl"]} style={styles.card}>
              {items.map((task, index) => (
                <View key={task.id}>
                  {index > 0 ? (
                    <View
                      style={[
                        styles.separator,
                        { backgroundColor: colors.border },
                      ]}
                    />
                  ) : null}
                  <SwipeActions
                    actions={[
                      {
                        key: "postpone",
                        label: "Reporter",
                        icon: { ios: "clock", android: "schedule" },
                        color: colors.system.orange,
                        onPress: () => onPostpone(task.id),
                      },
                      {
                        key: "delete",
                        label: "Supprimer",
                        icon: { ios: "trash", android: "delete" },
                        color: colors.system.red,
                        onPress: () => onDelete(task.id),
                      },
                    ]}
                  >
                    <ListRow
                      task={task}
                      onOpen={() => onOpen(task.id)}
                      onToggle={() => onToggle(task.id)}
                    />
                  </SwipeActions>
                </View>
              ))}
            </Surface>
          </View>
        );
      })}
    </View>
  );
}

const skeletonSections = [
  { key: "l1", rows: ["r1", "r2", "r3"] },
  { key: "l2", rows: ["r4", "r5"] },
];

export function ListViewSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.list}>
      {skeletonSections.map((section) => (
        <View key={section.key} style={styles.section}>
          <View style={styles.label}>
            <StatusLabelSkeleton />
          </View>
          <Surface radius={radius["2xl"]} style={styles.card}>
            {section.rows.map((key, index) => (
              <View key={key}>
                {index > 0 ? (
                  <View
                    style={[
                      styles.separator,
                      { backgroundColor: colors.border },
                    ]}
                  />
                ) : null}
                <ListRowSkeleton index={index} />
              </View>
            ))}
          </Surface>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
  },
  section: {
    gap: spacing[2],
  },
  label: {
    paddingHorizontal: spacing[1],
  },
  card: {
    overflow: "hidden",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 46,
  },
});
