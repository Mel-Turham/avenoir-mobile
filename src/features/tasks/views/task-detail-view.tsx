import { router, useLocalSearchParams, usePathname } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCategories } from "@/features/categories";
import { Button } from "@/shared/components/atoms/button";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import {
  DetailGroup,
  DetailRow,
  SectionLabel,
} from "../components/detail-group";
import {
  addDays,
  formatDue,
  fromKey,
  isOverdue,
  nextWeekday,
  referenceToday,
  toKey,
} from "../helpers/dates";
import { columnOf, isTaskCompleted, surfaces } from "../helpers/meta";
import {
  assigneeOptions,
  categoryOptions,
  columnColor,
  noneValue,
  priorityOptions,
  statusOptions,
} from "../helpers/options";
import { useTasks } from "../providers/tasks-provider";

type TaskDetailViewProps = {
  id?: string;
  onBack?: () => void;
};

export function TaskDetailView({ id: idProp, onBack }: TaskDetailViewProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string }>();
  const pathname = usePathname();
  const id = idProp ?? params.id;
  const embedded = onBack !== undefined;
  const close = onBack ?? (() => router.back());
  const { tasks, columns, update, remove, toggleDone } = useTasks();
  const categories = useCategories();
  const task = tasks.find((item) => item.id === id);
  const [confirming, setConfirming] = useState(false);

  if (!task) {
    return null;
  }

  const current = task;
  const done = isTaskCompleted(current);
  const overdue = !done && isOverdue(current.dueDate);
  const dueLabel = current.dueDate
    ? `${formatDue(current.dueDate)}${current.dueTime ? `, ${current.dueTime}` : ""}`
    : "Aucune";
  const dueKeys = [
    ...new Set(
      [
        current.dueDate ? toKey(current.dueDate) : undefined,
        toKey(referenceToday),
        toKey(addDays(referenceToday, 1)),
        toKey(nextWeekday(1)),
        toKey(nextWeekday(5)),
      ].filter((key): key is string => key !== undefined),
    ),
  ];

  return (
    <View
      style={
        embedded
          ? styles.embedded
          : [
              styles.sheet,
              {
                backgroundColor: surfaces[scheme].sheet,
                paddingBottom: insets.bottom + spacing[2],
              },
            ]
      }
    >
      <View style={styles.header}>
        {embedded ? (
          <IconButton
            icon={{ ios: "chevron.left", android: "arrow_back" }}
            accessibilityLabel="Retour"
            onPress={close}
          />
        ) : (
          <IconButton
            icon={{ ios: "xmark", android: "close" }}
            accessibilityLabel="Fermer"
            onPress={close}
          />
        )}
        {embedded ? null : (
          <IconButton
            icon={{ ios: "pencil", android: "edit" }}
            accessibilityLabel="Modifier"
            onPress={() =>
              router.push({
                pathname: pathname.startsWith("/calendar")
                  ? "/calendar/task/edit"
                  : "/tasks/new",
                params: { id: current.id },
              })
            }
          />
        )}
      </View>

      <View style={styles.heading}>
        <SelectMenu
          variant="chip"
          active
          accent={columnColor(colors, columnOf(columns, current.status))}
          accessibilityLabel="Statut"
          value={current.status}
          options={statusOptions(colors, columns)}
          onChange={(value) => update(current.id, { status: value })}
        />
        <ThemedText variant="title1" accessibilityRole="header">
          {current.title}
        </ThemedText>
        {current.dueDate ? (
          <View style={styles.due}>
            <SymbolView
              name={{ ios: "clock", android: "schedule" }}
              size={12}
              tintColor={overdue ? colors.destructive : colors.mutedForeground}
            />
            <ThemedText
              variant="footnote"
              tone={overdue ? "destructive" : "muted"}
            >
              Échéance : {dueLabel.charAt(0).toLowerCase()}
              {dueLabel.slice(1)}
            </ThemedText>
          </View>
        ) : null}
      </View>

      <DetailGroup>
        <DetailRow
          icon={{ ios: "person", android: "person" }}
          label="Assignée à"
        >
          <SelectMenu
            indicator="right"
            accessibilityLabel="Assignée à"
            value={current.assigneeId ?? noneValue}
            options={assigneeOptions(colors)}
            onChange={(value) =>
              update(current.id, {
                assigneeId: value === noneValue ? undefined : value,
              })
            }
          />
        </DetailRow>
        <DetailRow
          icon={{ ios: "calendar", android: "calendar_today" }}
          label="Échéance"
        >
          <SelectMenu
            indicator="right"
            accessibilityLabel="Échéance"
            tone={overdue ? colors.destructive : undefined}
            label={dueLabel}
            value={current.dueDate ? toKey(current.dueDate) : ""}
            options={dueKeys.map((key) => ({
              value: key,
              label: formatDue(fromKey(key)),
            }))}
            onChange={(value) =>
              update(current.id, { dueDate: fromKey(value) })
            }
          />
        </DetailRow>
        <DetailRow icon={{ ios: "flag", android: "flag" }} label="Priorité">
          <SelectMenu
            indicator="right"
            accessibilityLabel="Priorité"
            value={current.priority}
            options={priorityOptions(colors)}
            onChange={(value) => update(current.id, { priority: value })}
          />
        </DetailRow>
        <DetailRow icon={{ ios: "tag", android: "sell" }} label="Catégorie">
          <SelectMenu
            indicator="right"
            accessibilityLabel="Catégorie"
            value={current.categoryId}
            options={categoryOptions(colors, categories)}
            onChange={(value) => update(current.id, { categoryId: value })}
          />
        </DetailRow>
      </DetailGroup>

      {current.description ? (
        <View style={styles.description}>
          <SectionLabel>Description</SectionLabel>
          <View
            style={[
              styles.descriptionCard,
              { backgroundColor: surfaces[scheme].group },
            ]}
          >
            <ThemedText variant="subheadline">{current.description}</ThemedText>
          </View>
        </View>
      ) : null}

      <View style={styles.footer}>
        <Button
          size="medium"
          title={done ? "Marquer comme non terminée" : "Marquer comme terminée"}
          onPress={() => {
            toggleDone(current.id);
            close();
          }}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => setConfirming(true)}
          style={styles.delete}
        >
          <ThemedText
            variant="subheadline"
            tone="destructive"
            style={styles.medium}
          >
            Supprimer la tâche
          </ThemedText>
        </Pressable>
      </View>
      <ConfirmDialog
        visible={confirming}
        title="Supprimer la tâche ?"
        message="Cette action est définitive."
        confirmLabel="Supprimer"
        onConfirm={() => {
          setConfirming(false);
          close();
          remove(current.id);
        }}
        onDismiss={() => setConfirming(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  embedded: {
    gap: spacing[4],
  },
  sheet: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  heading: {
    alignItems: "flex-start",
    gap: spacing[2],
  },
  due: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  description: {
    gap: spacing[2],
  },
  descriptionCard: {
    padding: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  footer: {
    gap: spacing[1],
    marginTop: spacing[2],
  },
  delete: {
    alignItems: "center",
    paddingVertical: spacing[3],
  },
  medium: {
    fontWeight: "500",
  },
});
