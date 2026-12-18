import { Host, TextInput } from "@expo/ui";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCategories } from "@/features/categories";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { DateField } from "@/shared/components/molecules/date-field";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, sheetBottom, spacing, type } from "@/shared/theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";

import {
  DetailGroup,
  DetailRow,
  SectionLabel,
} from "../components/detail-group";
import { taskStart } from "../helpers/calendar";
import { addDays, nextWeekday, referenceToday, toKey } from "../helpers/dates";
import { priorityMeta, priorityOrder, surfaces } from "../helpers/meta";
import {
  assigneeOptions,
  categoryOptions,
  noneValue,
  statusOptions,
} from "../helpers/options";
import { useTasks } from "../providers/tasks-provider";
import type { TaskPriority, TaskStatus } from "../types";

const shortcuts = [
  { key: "today", label: "Aujourd’hui", date: () => referenceToday },
  { key: "tomorrow", label: "Demain", date: () => addDays(referenceToday, 1) },
  { key: "monday", label: "Lundi", date: () => nextWeekday(1) },
  {
    key: "later",
    label: "Plus tard…",
    date: () => addDays(referenceToday, 14),
  },
];

function atTime(date: Date, hours: number, minutes: number) {
  const next = new Date(date);
  next.setHours(hours, minutes, 0, 0);
  return next;
}

function formatTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function NewTaskView({ switcher }: { switcher?: ReactNode }) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ status?: TaskStatus; id?: string }>();
  const { add, update, columns, tasks } = useTasks();
  const existing = params.id
    ? tasks.find((task) => task.id === params.id)
    : undefined;
  const [title, setTitle] = useState(existing?.title ?? "");
  const [details, setDetails] = useState(existing?.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(
    existing?.priority ?? "medium",
  );
  const [status, setStatus] = useState<TaskStatus>(
    existing?.status ?? params.status ?? columns[0]?.id ?? "todo",
  );
  const categories = useCategories();
  const [category, setCategory] = useState<string>(
    existing?.categoryId ?? categories[0]?.id ?? "",
  );
  const [assignee, setAssignee] = useState<string>(
    existing?.assigneeId ?? noneValue,
  );
  const [date, setDate] = useState<Date | null>(() =>
    existing?.dueDate
      ? (taskStart(existing) ?? atTime(existing.dueDate, 9, 0))
      : null,
  );
  const [timed, setTimed] = useState(Boolean(existing?.dueTime));
  const ready = title.trim().length > 0;

  function save() {
    if (!ready) return;
    const values = {
      title: title.trim(),
      description: details.trim() || undefined,
      status,
      priority,
      categoryId: category,
      dueDate: date ? atTime(date, 0, 0) : undefined,
      dueTime: date && timed ? formatTime(date) : undefined,
      assigneeId: assignee === noneValue ? undefined : assignee,
    };
    if (existing) update(existing.id, values);
    else add(values);
    router.back();
  }

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[2]}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: surfaces[scheme].sheet }}
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + sheetBottom },
      ]}
    >
      <SheetHeader
        title={existing ? "Modifier la tâche" : "Nouvelle tâche"}
        confirmLabel={existing ? "Enregistrer" : "Créer la tâche"}
        ready={ready}
        onConfirm={save}
      />
      {switcher}

      <View style={[styles.card, { backgroundColor: surfaces[scheme].group }]}>
        <Host matchContents={{ vertical: true }}>
          <TextInput
            accessibilityLabel="Titre de la tâche"
            placeholder="Titre de la tâche"
            defaultValue={title}
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            onChangeText={setTitle}
            textStyle={{
              fontSize: type.title3.fontSize,
              fontWeight: "600",
              color: colors.foreground,
            }}
          />
        </Host>
        <View style={[styles.rule, { backgroundColor: colors.border }]} />
        <Host matchContents={{ vertical: true }}>
          <TextInput
            accessibilityLabel="Détails"
            placeholder="Détails, liens…"
            defaultValue={details}
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            multiline
            onChangeText={setDetails}
            textStyle={{
              fontSize: type.subheadline.fontSize,
              color: colors.foreground,
            }}
          />
        </Host>
      </View>

      <View style={styles.block}>
        <SectionLabel>Priorité</SectionLabel>
        <SegmentedControl
          value={priority}
          onChange={setPriority}
          options={priorityOrder.map((item) => ({
            value: item,
            label: priorityMeta[item].label,
          }))}
        />
      </View>

      <DetailGroup>
        <DetailRow
          icon={{ ios: "circle.lefthalf.filled", android: "contrast" }}
          label="Statut"
        >
          <SelectMenu
            accessibilityLabel="Statut"
            value={status}
            options={statusOptions(colors, columns)}
            onChange={setStatus}
          />
        </DetailRow>
        <DetailRow
          icon={{ ios: "calendar", android: "calendar_today" }}
          label="Échéance"
        >
          {date ? (
            <View style={styles.inline}>
              <DateField
                mode="date"
                value={date}
                onChange={(next) =>
                  setDate(atTime(next, date.getHours(), date.getMinutes()))
                }
              />
              <IconButton
                icon={{ ios: "xmark.circle.fill", android: "cancel" }}
                accessibilityLabel="Retirer l’échéance"
                onPress={() => {
                  setDate(null);
                  setTimed(false);
                }}
              />
            </View>
          ) : (
            <AddValue
              label="Ajouter"
              onPress={() => setDate(atTime(referenceToday, 9, 0))}
            />
          )}
        </DetailRow>
        {date ? (
          <DetailRow icon={{ ios: "clock", android: "schedule" }} label="Heure">
            {timed ? (
              <View style={styles.inline}>
                <DateField mode="time" value={date} onChange={setDate} />
                <IconButton
                  icon={{ ios: "xmark.circle.fill", android: "cancel" }}
                  accessibilityLabel="Retirer l’heure"
                  onPress={() => setTimed(false)}
                />
              </View>
            ) : (
              <AddValue label="Ajouter" onPress={() => setTimed(true)} />
            )}
          </DetailRow>
        ) : null}
        <DetailRow icon={{ ios: "tag", android: "sell" }} label="Catégorie">
          <SelectMenu
            accessibilityLabel="Catégorie"
            value={category}
            options={categoryOptions(colors, categories)}
            onChange={setCategory}
          />
        </DetailRow>
        <DetailRow
          icon={{ ios: "person", android: "person" }}
          label="Assignée à"
        >
          <SelectMenu
            accessibilityLabel="Assignée à"
            value={assignee}
            options={assigneeOptions(colors)}
            onChange={setAssignee}
          />
        </DetailRow>
      </DetailGroup>

      <View style={styles.shortcuts}>
        {shortcuts.map((shortcut) => {
          const active =
            date !== null && toKey(shortcut.date()) === toKey(date);

          return (
            <Pressable
              key={shortcut.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() =>
                setDate(
                  atTime(
                    shortcut.date(),
                    date?.getHours() ?? 9,
                    date?.getMinutes() ?? 0,
                  ),
                )
              }
              style={[
                styles.shortcut,
                {
                  backgroundColor: active
                    ? withAlpha(colors.primary, scheme === "dark" ? 0.22 : 0.13)
                    : groupedFill[scheme],
                },
              ]}
            >
              <ThemedText
                variant="footnote"
                tone={active ? "primary" : "default"}
                style={styles.medium}
              >
                {shortcut.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  card: {
    gap: spacing[2],
    padding: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  rule: {
    height: StyleSheet.hairlineWidth,
  },
  block: {
    gap: spacing[2],
  },
  shortcuts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  shortcut: {
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  inline: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  medium: {
    fontWeight: "500",
  },
});

function AddValue({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={spacing[2]}
      style={addStyles.add}
    >
      <SymbolView
        name={{ ios: "plus", android: "add" }}
        size={13}
        weight="semibold"
        tintColor={colors.primary}
      />
      <ThemedText variant="subheadline" tone="primary">
        {label}
      </ThemedText>
    </Pressable>
  );
}

const addStyles = StyleSheet.create({
  add: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
});
