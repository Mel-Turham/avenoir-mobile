import { Host, TextInput } from "@expo/ui";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  categoryOptions,
  categoryOrder,
  DetailGroup,
  DetailRow,
  type TaskCategory,
  taskSurfaces,
  toKey,
} from "@/features/tasks";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Toggle } from "@/shared/components/atoms/toggle";
import { DateField } from "@/shared/components/molecules/date-field";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, type } from "@/shared/theme";

import { useEvents } from "../providers/events-provider";

function nextHour() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return date;
}

function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60_000);
}

function withDay(day: Date, time: Date) {
  const next = new Date(day);
  next.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return next;
}

function formatTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function NewEventView({ switcher }: { switcher?: ReactNode }) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { add } = useEvents();
  const [title, setTitle] = useState("");
  const [allDay, setAllDay] = useState(false);
  const [start, setStart] = useState(nextHour);
  const [end, setEnd] = useState(() => addMinutes(nextHour(), 60));
  const [category, setCategory] = useState<TaskCategory>(categoryOrder[0]);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const invalidRange = !allDay && end.getTime() <= start.getTime();
  const ready = title.trim().length > 0 && !invalidRange;
  const surface = taskSurfaces[scheme];

  function changeStart(next: Date) {
    const duration = end.getTime() - start.getTime();
    setStart(next);
    setEnd(new Date(next.getTime() + Math.max(duration, 15 * 60_000)));
  }

  function save() {
    if (!ready) return;
    add({
      title: title.trim(),
      date: toKey(start),
      allDay,
      start: allDay ? undefined : formatTime(start),
      end: allDay ? undefined : formatTime(end),
      categoryId: category,
      location: location.trim() || undefined,
      description: description.trim() || undefined,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  const field = {
    placeholderTextColor: colors.placeholder,
    selectionColor: colors.primary,
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: surface.sheet }}
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + spacing[4] },
      ]}
    >
      <SheetHeader
        title="Nouvel événement"
        confirmLabel="Créer l’événement"
        ready={ready}
        onConfirm={save}
      />
      {switcher}

      <View style={[styles.card, { backgroundColor: surface.group }]}>
        <Host matchContents={{ vertical: true }}>
          <TextInput
            accessibilityLabel="Titre de l’événement"
            placeholder="Ex. : Réunion produit"
            {...field}
            onChangeText={setTitle}
            textStyle={{
              fontSize: type.title3.fontSize,
              fontWeight: "600",
              color: colors.foreground,
            }}
          />
        </Host>
      </View>

      <DetailGroup>
        <DetailRow
          icon={{ ios: "sun.max", android: "wb_sunny" }}
          label="Toute la journée"
        >
          <Toggle
            value={allDay}
            onChange={setAllDay}
            accessibilityLabel="Toute la journée"
          />
        </DetailRow>
        <DetailRow
          icon={{ ios: "calendar", android: "calendar_today" }}
          label="Date"
        >
          <DateField
            mode="date"
            value={start}
            onChange={(day) => {
              setStart(withDay(day, start));
              setEnd(withDay(day, end));
            }}
          />
        </DetailRow>
        {allDay ? null : (
          <>
            <DetailRow
              icon={{ ios: "clock", android: "schedule" }}
              label="Début"
            >
              <DateField mode="time" value={start} onChange={changeStart} />
            </DetailRow>
            <DetailRow
              icon={{ ios: "clock.badge.checkmark", android: "update" }}
              label="Fin"
            >
              <DateField mode="time" value={end} onChange={setEnd} />
            </DetailRow>
          </>
        )}
        <DetailRow icon={{ ios: "tag", android: "sell" }} label="Catégorie">
          <SelectMenu
            accessibilityLabel="Catégorie"
            value={category}
            options={categoryOptions(colors)}
            onChange={setCategory}
          />
        </DetailRow>
      </DetailGroup>
      {invalidRange ? (
        <ThemedText
          variant="footnote"
          style={[styles.error, { color: colors.system.red }]}
        >
          La fin doit être après le début.
        </ThemedText>
      ) : null}

      <View style={[styles.card, { backgroundColor: surface.group }]}>
        <Host matchContents={{ vertical: true }}>
          <TextInput
            accessibilityLabel="Lieu"
            placeholder="Salle, adresse ou lien de visio"
            {...field}
            onChangeText={setLocation}
            textStyle={{
              fontSize: type.subheadline.fontSize,
              color: colors.foreground,
            }}
          />
        </Host>
        <View style={[styles.rule, { backgroundColor: colors.border }]} />
        <Host matchContents={{ vertical: true }}>
          <TextInput
            accessibilityLabel="Description"
            placeholder="Ordre du jour, notes…"
            multiline
            {...field}
            onChangeText={setDescription}
            textStyle={{
              fontSize: type.subheadline.fontSize,
              color: colors.foreground,
            }}
          />
        </Host>
      </View>
    </ScrollView>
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
  error: {
    marginTop: -spacing[2],
    paddingHorizontal: spacing[1],
  },
});
