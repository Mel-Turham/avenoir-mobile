import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings";
import {
  DetailGroup,
  DetailRow,
  SectionLabel,
  taskSurfaces,
} from "@/features/tasks";
import { Avatar } from "@/shared/components/atoms/avatar";
import {
  GoogleCalendarLogo,
  OutlookLogo,
} from "@/shared/components/atoms/brand-logos";
import { Button } from "@/shared/components/atoms/button";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

import { eventTone } from "../components/event-tone";
import { categoryOf, statusMeta } from "../helpers/categories";
import { isSameDay, longDateLabel } from "../helpers/dates";
import {
  canMoveEvent,
  formatEventRange,
  IMPORTED_SOURCE_LABEL,
  importedSource,
} from "../helpers/events";
import { members } from "../helpers/members";
import { useEvents } from "../providers/events-provider";
import type { EventStatus } from "../types";

const statusIcons: Record<EventStatus, Glyph> = {
  confirmed: { ios: "checkmark", android: "check" },
  tentative: { ios: "questionmark", android: "question_mark" },
  cancelled: { ios: "xmark", android: "close" },
};

type EventDetailViewProps = {
  id?: string;
  onBack?: () => void;
};

export function EventDetailView({ id: idProp, onBack }: EventDetailViewProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string }>();
  const id = idProp ?? params.id;
  const embedded = onBack !== undefined;
  const close = onBack ?? (() => router.back());
  const { events, deleteEvent } = useEvents();
  const { settings } = useSettings();
  const [confirming, setConfirming] = useState(false);
  const event = events.find((item) => item.id === id);

  if (!event) return null;

  const current = event;
  const category = categoryOf(current.categoryId);
  const tone = eventTone(colors, scheme, current.categoryId);
  const status = statusMeta[current.status];
  const statusColor = colors.system[status.color];
  const attendees = members.filter((member) =>
    current.attendeeIds.includes(member.id),
  );
  const imported = importedSource(current);
  const editable = canMoveEvent(current);
  const dateLine = isSameDay(current.start, current.end)
    ? `${longDateLabel(current.start)} · ${formatEventRange(current, settings.timeFormat)}`
    : `${longDateLabel(current.start)} – ${longDateLabel(current.end)}`;

  return (
    <View
      style={
        embedded
          ? styles.embedded
          : [
              styles.sheet,
              {
                backgroundColor: taskSurfaces[scheme].sheet,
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
        {editable && !embedded ? (
          <IconButton
            icon={{ ios: "pencil", android: "edit" }}
            accessibilityLabel="Modifier"
            onPress={() =>
              router.push({
                pathname: "/calendar/new",
                params: { id: current.id },
              })
            }
          />
        ) : null}
      </View>

      <View style={styles.heading}>
        <View style={styles.chips}>
          <View style={[styles.chip, { backgroundColor: tone.fill }]}>
            <View style={[styles.dot, { backgroundColor: tone.accent }]} />
            <ThemedText
              variant="caption1"
              style={[styles.chipText, { color: tone.accent }]}
            >
              {category.name}
            </ThemedText>
          </View>
          <View
            style={[
              styles.chip,
              { backgroundColor: withAlpha(statusColor, 0.16) },
            ]}
          >
            <SymbolView
              name={statusIcons[current.status]}
              size={9}
              weight="bold"
              tintColor={statusColor}
            />
            <ThemedText
              variant="caption1"
              style={[styles.chipText, { color: statusColor }]}
            >
              {status.label}
            </ThemedText>
          </View>
        </View>
        <ThemedText
          variant="title1"
          accessibilityRole="header"
          style={current.status === "cancelled" && styles.cancelled}
        >
          {current.title}
        </ThemedText>
        <ThemedText variant="subheadline" tone="muted">
          {dateLine}
        </ThemedText>
      </View>

      <DetailGroup>
        <DetailRow
          icon={{ ios: "mappin.and.ellipse", android: "location_on" }}
          label="Lieu"
        >
          <ThemedText variant="subheadline" tone="muted" numberOfLines={1}>
            {current.location ?? "Aucun"}
          </ThemedText>
        </DetailRow>
        <DetailRow
          icon={{ ios: "bell", android: "notifications" }}
          label="Rappel"
        >
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: "/settings/[section]",
                params: { section: "notifications" },
              })
            }
            style={styles.value}
          >
            <ThemedText variant="subheadline" tone="muted">
              {settings.reminderMinutes > 0
                ? `${settings.reminderMinutes} min avant`
                : "Aucun rappel"}
            </ThemedText>
            <SymbolView
              name={{ ios: "chevron.right", android: "chevron_right" }}
              size={11}
              weight="semibold"
              tintColor={colors.placeholder}
            />
          </Pressable>
        </DetailRow>
      </DetailGroup>

      <View style={styles.section}>
        <SectionLabel>{`Participants · ${attendees.length}`}</SectionLabel>
        {attendees.length === 0 ? (
          <ThemedText variant="subheadline" tone="muted">
            Aucun participant.
          </ThemedText>
        ) : (
          <DetailGroup>
            {attendees.map((member) => (
              <View key={member.id} style={styles.member}>
                <Avatar
                  initials={member.initials}
                  color={member.color}
                  size={30}
                />
                <ThemedText
                  variant="subheadline"
                  style={styles.memberName}
                  numberOfLines={1}
                >
                  {member.name}
                </ThemedText>
                <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
                  {member.id === current.createdById
                    ? "Organisateur"
                    : member.role}
                </ThemedText>
              </View>
            ))}
          </DetailGroup>
        )}
      </View>

      {current.description ? (
        <View style={styles.section}>
          <SectionLabel>Description</SectionLabel>
          <View
            style={[
              styles.description,
              { backgroundColor: taskSurfaces[scheme].group },
            ]}
          >
            <ThemedText variant="subheadline">{current.description}</ThemedText>
          </View>
        </View>
      ) : null}

      {imported ? (
        <View style={styles.source}>
          {imported === "google" ? (
            <GoogleCalendarLogo size={16} />
          ) : (
            <OutlookLogo size={16} />
          )}
          <ThemedText variant="footnote" tone="muted">
            Importé de {IMPORTED_SOURCE_LABEL[imported]}
          </ThemedText>
        </View>
      ) : null}

      {editable && !embedded ? (
        <Button
          title="Supprimer l’événement"
          variant="destructive"
          onPress={() => setConfirming(true)}
          style={styles.delete}
        />
      ) : null}

      <ConfirmDialog
        visible={confirming}
        title="Supprimer l’événement ?"
        message={`« ${current.title} » sera retiré du calendrier.`}
        confirmLabel="Supprimer"
        onConfirm={() => {
          setConfirming(false);
          close();
          deleteEvent(current.id);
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
    gap: spacing[1.5],
  },
  chips: {
    flexDirection: "row",
    gap: spacing[1.5],
    marginBottom: spacing[1],
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing[2],
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  chipText: {
    fontWeight: "600",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  cancelled: {
    textDecorationLine: "line-through",
  },
  value: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  section: {
    gap: spacing[2],
  },
  member: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 48,
    paddingHorizontal: spacing[3],
  },
  memberName: {
    flex: 1,
    fontWeight: "500",
  },
  description: {
    padding: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  source: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  delete: {
    marginTop: spacing[2],
  },
});
