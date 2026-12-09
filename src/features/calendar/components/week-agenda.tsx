import { SymbolView } from "expo-symbols";
import { Fragment, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { TimeFormat } from "@/features/settings";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import {
  capitalize,
  formatDuration,
  formatTime,
  isSameDay,
  isToday,
  sectionDayLabel,
  startOfDay,
  weekdayName,
} from "../helpers/dates";
import { eventMinutes, eventsOn } from "../helpers/events";
import type { CalendarEvent } from "../types";
import { AgendaRow } from "./event-card";
import { NowLine } from "./now-line";

type WeekAgendaProps = {
  days: Date[];
  events: CalendarEvent[];
  timeFormat: TimeFormat;
  now: Date;
  selected: Date;
  onSectionLayout: (key: string, y: number) => void;
  onOpen: (event: CalendarEvent) => void;
};

export function WeekAgenda({
  days,
  events,
  timeFormat,
  now,
  selected,
  onSectionLayout,
  onOpen,
}: WeekAgendaProps) {
  const { scheme } = useTheme();
  const [showPast, setShowPast] = useState(false);
  const today = startOfDay(now);
  const sections = days.map((day) => ({ day, items: eventsOn(events, day) }));
  const past = sections.filter((section) => section.day < today);
  const upcoming = sections.filter((section) => section.day >= today);
  const pastCount = past.reduce(
    (sum, section) => sum + section.items.length,
    0,
  );
  const all = sections.flatMap((section) => section.items);
  const total = new Set(all.map((event) => event.id)).size;
  const meetingMinutes = all
    .filter((event) => event.categoryId === "cat-meeting")
    .reduce((sum, event) => sum + eventMinutes(event), 0);
  const busyDays = sections.filter(
    (section) => section.items.length >= 5,
  ).length;
  const expanded = showPast || selected < today;
  const visible = expanded ? sections : upcoming;

  return (
    <View style={styles.agenda}>
      <ThemedText variant="footnote" tone="muted">
        {total} événements · {formatDuration(meetingMinutes)} en réunion ·{" "}
        {busyDays} {busyDays > 1 ? "jours chargés" : "jour chargé"}
      </ThemedText>

      {past.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setShowPast(!expanded)}
          style={[styles.past, { backgroundColor: groupedFill[scheme] }]}
        >
          <ThemedText variant="footnote" style={styles.pastLabel}>
            {capitalize(weekdayName(past[0].day))} {past[0].day.getDate()}
            {past.length > 1
              ? ` – ${weekdayName(past[past.length - 1].day)} ${past[past.length - 1].day.getDate()}`
              : ""}
          </ThemedText>
          <ThemedText variant="caption1" tone="muted">
            {pastCount} passés
          </ThemedText>
          <PastChevron open={expanded} />
        </Pressable>
      ) : null}

      {visible.map(({ day, items }) => {
        const current = isToday(day);
        const upcomingIndex = items.findIndex(
          (event) => !event.allDay && event.start > now,
        );
        const nowIndex = !current
          ? -1
          : upcomingIndex === -1
            ? items.length
            : upcomingIndex;
        return (
          <View
            key={day.toISOString()}
            style={styles.section}
            onLayout={(event) =>
              onSectionLayout(day.toDateString(), event.nativeEvent.layout.y)
            }
          >
            <View style={styles.sectionHeader}>
              <ThemedText
                variant="caption1"
                tone={current || isSameDay(day, selected) ? "primary" : "muted"}
                style={styles.sectionLabel}
              >
                {sectionDayLabel(day)}
                {current ? " · AUJOURD’HUI" : ""}
              </ThemedText>
              <ThemedText variant="caption1" tone="muted">
                {items.length === 0
                  ? "Libre"
                  : `${items.length} événement${items.length > 1 ? "s" : ""}`}
              </ThemedText>
            </View>
            {items.map((event, index) => (
              <Fragment key={event.id}>
                {index === nowIndex ? (
                  <NowLine label={formatTime(now, timeFormat)} />
                ) : null}
                <AgendaRow
                  event={event}
                  timeFormat={timeFormat}
                  onPress={() => onOpen(event)}
                />
              </Fragment>
            ))}
            {current && nowIndex === items.length ? (
              <NowLine label={formatTime(now, timeFormat)} />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function PastChevron({ open }: { open: boolean }) {
  const { colors } = useTheme();
  return (
    <SymbolView
      name={
        open
          ? { ios: "chevron.up", android: "expand_less" }
          : { ios: "chevron.down", android: "expand_more" }
      }
      size={11}
      weight="semibold"
      tintColor={colors.mutedForeground}
    />
  );
}

const styles = StyleSheet.create({
  agenda: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
  },
  past: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  pastLabel: {
    flex: 1,
    fontWeight: "500",
  },
  section: {
    gap: spacing[2],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionLabel: {
    fontWeight: "600",
  },
});
