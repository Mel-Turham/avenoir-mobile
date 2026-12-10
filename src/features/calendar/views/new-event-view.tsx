import { Host, TextInput } from "@expo/ui";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCategories } from "@/features/categories";
import { useSettings } from "@/features/settings";
import { DetailGroup, DetailRow, taskSurfaces } from "@/features/tasks";
import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Toggle } from "@/shared/components/atoms/toggle";
import { DateField } from "@/shared/components/molecules/date-field";
import {
  FocusRing,
  useFieldFocus,
} from "@/shared/components/molecules/focus-ring";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, type } from "@/shared/theme";

import { ParticipantsMenu } from "../components/participants-menu";
import { statusMeta, statusOrder } from "../helpers/categories";
import { addMinutes, endOfDay, minute, startOfDay } from "../helpers/dates";
import { currentMemberId, members } from "../helpers/members";
import { newId, useEvents } from "../providers/events-provider";
import type { EventStatus } from "../types";

type NewEventViewProps = {
  eventId?: string;
  initialStart?: Date;
  switcher?: ReactNode;
};

function nextHour() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return date;
}

function withDay(day: Date, time: Date) {
  const next = new Date(day);
  next.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return next;
}

export function NewEventView({
  eventId,
  initialStart,
  switcher,
}: NewEventViewProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { events, saveEvent } = useEvents();
  const categories = useCategories();
  const { settings } = useSettings();
  const existing = eventId
    ? events.find((event) => event.id === eventId)
    : undefined;
  const firstStart = existing?.start ?? initialStart ?? nextHour();
  const [title, setTitle] = useState(existing?.title ?? "");
  const [location, setLocation] = useState(existing?.location ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [allDay, setAllDay] = useState(existing?.allDay ?? false);
  const [start, setStart] = useState(firstStart);
  const [end, setEnd] = useState(
    () => existing?.end ?? addMinutes(firstStart, settings.defaultEventMinutes),
  );
  const [categoryId, setCategoryId] = useState(
    existing?.categoryId ?? categories[0]?.id ?? "",
  );
  const [status, setStatus] = useState<EventStatus>(
    existing?.status ?? "confirmed",
  );
  const [attendeeIds, setAttendeeIds] = useState<string[]>(
    existing?.attendeeIds ?? [currentMemberId],
  );
  const invalidRange = allDay
    ? startOfDay(end) < startOfDay(start)
    : end.getTime() <= start.getTime();
  const ready = title.trim().length > 0 && !invalidRange;
  const surface = taskSurfaces[scheme];

  function changeStart(next: Date) {
    const duration = end.getTime() - start.getTime();
    setStart(next);
    setEnd(new Date(next.getTime() + Math.max(duration, 15 * minute)));
  }

  function save() {
    if (!ready) return;
    const values = {
      title: title.trim(),
      location: location.trim() || undefined,
      description: description.trim() || undefined,
      start: allDay ? startOfDay(start) : start,
      end: allDay ? endOfDay(end) : end,
      allDay,
      categoryId,
      status,
      attendeeIds,
    };
    saveEvent(
      existing
        ? { ...existing, ...values }
        : {
            ...values,
            id: newId("evt"),
            createdById: currentMemberId,
            source: "avenoir",
          },
    );
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  const notesFocus = useFieldFocus();
  const field = {
    placeholderTextColor: colors.placeholder,
    selectionColor: colors.primary,
  };

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[12]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      style={{ backgroundColor: surface.sheet }}
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + spacing[4] },
      ]}
    >
      <SheetHeader
        title={existing ? "Modifier l’événement" : "Nouvel événement"}
        confirmLabel={existing ? "Enregistrer" : "Créer l’événement"}
        ready={ready}
        onConfirm={save}
      />
      {switcher}

      <View style={[styles.card, { backgroundColor: surface.group }]}>
        <View style={styles.line}>
          <SymbolView
            name={{ ios: "textformat", android: "title" }}
            size={18}
            tintColor={colors.mutedForeground}
            style={styles.icon}
          />
          <Host matchContents={{ vertical: true }} style={styles.flex}>
            <TextInput
              accessibilityLabel="Titre de l’événement"
              placeholder="Ex. : Réunion produit"
              defaultValue={title}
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
        <Divider style={styles.divider} />
        <View style={styles.line}>
          <SymbolView
            name={{ ios: "mappin.and.ellipse", android: "location_on" }}
            size={18}
            tintColor={colors.mutedForeground}
            style={styles.icon}
          />
          <Host matchContents={{ vertical: true }} style={styles.flex}>
            <TextInput
              accessibilityLabel="Lieu"
              placeholder="Salle, adresse ou lien de visio"
              defaultValue={location}
              {...field}
              onChangeText={setLocation}
              textStyle={{
                fontSize: type.subheadline.fontSize,
                color: colors.foreground,
              }}
            />
          </Host>
        </View>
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
          label="Début"
        >
          <View style={styles.when}>
            <DateField
              mode="date"
              value={start}
              onChange={(day) => changeStart(withDay(day, start))}
            />
            {allDay ? null : (
              <DateField mode="time" value={start} onChange={changeStart} />
            )}
          </View>
        </DetailRow>
        <DetailRow
          icon={{ ios: "calendar.badge.clock", android: "event" }}
          label="Fin"
        >
          <View style={styles.when}>
            <DateField
              mode="date"
              value={end}
              onChange={(day) => setEnd(withDay(day, end))}
            />
            {allDay ? null : (
              <DateField mode="time" value={end} onChange={setEnd} />
            )}
          </View>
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

      <DetailGroup>
        <DetailRow icon={{ ios: "tag", android: "sell" }} label="Catégorie">
          <SelectMenu
            accessibilityLabel="Catégorie"
            value={categoryId}
            options={categories.map((category) => ({
              value: category.id,
              label: category.name,
              icon: { ios: "circle.fill", android: "circle" },
              iconSize: 8,
              color: colors.system[category.color],
            }))}
            onChange={setCategoryId}
          />
        </DetailRow>
        <DetailRow
          icon={{ ios: "checkmark.circle", android: "check_circle" }}
          label="Statut"
        >
          <SelectMenu
            accessibilityLabel="Statut"
            value={status}
            options={statusOrder.map((value) => ({
              value,
              label: statusMeta[value].label,
            }))}
            onChange={setStatus}
          />
        </DetailRow>
        <DetailRow
          icon={{ ios: "person.2", android: "group" }}
          label="Participants"
        >
          <ParticipantsMenu
            members={members}
            value={attendeeIds}
            onChange={setAttendeeIds}
          />
        </DetailRow>
        <DetailRow
          icon={{ ios: "bell", android: "notifications" }}
          label="Rappel"
        >
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Ouvre les réglages des notifications"
            onPress={() =>
              router.push({
                pathname: "/settings/[section]",
                params: { section: "notifications" },
              })
            }
          >
            <ThemedText variant="subheadline" tone="muted">
              {settings.reminderMinutes > 0
                ? `${settings.reminderMinutes} min avant`
                : "Aucun"}
            </ThemedText>
          </Pressable>
        </DetailRow>
      </DetailGroup>

      <View
        style={[styles.card, styles.notes, { backgroundColor: surface.group }]}
      >
        <FocusRing focus={notesFocus} radius={radius.xl} />
        <Host matchContents={{ vertical: true }}>
          <TextInput
            accessibilityLabel="Description"
            onFocus={notesFocus.onFocus}
            onBlur={notesFocus.onBlur}
            placeholder="Ordre du jour, notes…"
            multiline
            defaultValue={description}
            {...field}
            onChangeText={setDescription}
            textStyle={{
              fontSize: type.subheadline.fontSize,
              color: colors.foreground,
            }}
          />
        </Host>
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
    gap: spacing[3],
    padding: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  notes: {
    minHeight: 96,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  icon: {
    width: 22,
    height: 22,
  },
  divider: {
    marginLeft: 22 + spacing[3],
  },
  flex: {
    flex: 1,
  },
  when: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  error: {
    marginTop: -spacing[2],
    paddingHorizontal: spacing[1],
  },
});
