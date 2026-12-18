import { SymbolView } from "expo-symbols";
import { Fragment, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { TimeFormat } from "@/features/settings";
import type { Task } from "@/features/tasks";
import { SkeletonLine } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { capitalize } from "@/shared/utils/time";

import {
  formatTime,
  isSameDay,
  isToday,
  shortDayLabel,
  startOfDay,
  weekdayName,
} from "../helpers/dates";
import { dayItems, type GridItem, gridItemStart } from "../helpers/events";
import type { CalendarEvent } from "../types";
import { AgendaRow, AgendaRowSkeleton } from "./event-card";
import { NowLine } from "./now-line";
import { TaskChip } from "./task-chip";

type WeekAgendaProps = {
  days: Date[];
  events: CalendarEvent[];
  tasks: Task[];
  timeFormat: TimeFormat;
  now: Date;
  selected: Date;
  onSectionLayout: (key: string, y: number) => void;
  onOpen: (event: CalendarEvent) => void;
  onOpenTask: (task: Task) => void;
};

export function WeekAgenda({
  days,
  events,
  tasks,
  timeFormat,
  now,
  selected,
  onSectionLayout,
  onOpen,
  onOpenTask,
}: WeekAgendaProps) {
  const [showPast, setShowPast] = useState(false);
  const today = startOfDay(now);
  const sections = days.map((day) => ({
    day,
    items: dayItems(events, tasks, day),
  }));
  const past = sections.filter((section) => section.day < today);
  const upcoming = sections.filter((section) => section.day >= today);
  const pastCount = past.reduce(
    (sum, section) => sum + section.items.length,
    0,
  );
  const expanded = showPast || selected < today;
  const visible = expanded ? sections : upcoming;

  return (
    <View style={styles.agenda}>
      {past.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setShowPast(!expanded)}
          style={({ pressed }) => [styles.past, pressed && styles.pressed]}
        >
          <ThemedText variant="footnote" tone="muted" style={styles.pastLabel}>
            {expanded
              ? "Masquer les jours passés"
              : pastCount > 0
                ? `${pastCount} élément${pastCount > 1 ? "s" : ""} passé${pastCount > 1 ? "s" : ""} cette semaine`
                : "Jours passés"}
          </ThemedText>
          <PastChevron open={expanded} />
        </Pressable>
      ) : null}

      {visible.map(({ day, items }) => {
        const current = isToday(day);
        const upcomingIndex = items.findIndex((item) => {
          const start = gridItemStart(item);
          return start !== null && start > now;
        });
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
                variant="headline"
                tone={current ? "primary" : "default"}
                style={styles.sectionLabel}
              >
                {current ? "Aujourd’hui" : capitalize(weekdayName(day))}
              </ThemedText>
              <ThemedText
                variant="subheadline"
                tone={
                  isSameDay(day, selected) && !current ? "primary" : "muted"
                }
              >
                {shortDayLabel(day)}
              </ThemedText>
            </View>
            {items.length === 0 && !current ? (
              <ThemedText variant="footnote" tone="muted">
                Rien de prévu
              </ThemedText>
            ) : null}
            {items.map((item, index) => (
              <Fragment
                key={item.type === "event" ? item.event.id : item.task.id}
              >
                {index === nowIndex ? (
                  <NowLine label={formatTime(now, timeFormat)} />
                ) : null}
                {item.type === "event" ? (
                  <AgendaRow
                    event={item.event}
                    timeFormat={timeFormat}
                    onPress={() => onOpen(item.event)}
                  />
                ) : (
                  <View style={styles.taskRow}>
                    <ThemedText
                      variant="footnote"
                      tone="muted"
                      style={styles.taskTime}
                    >
                      {formatGridTime(item, timeFormat)}
                    </ThemedText>
                    <TaskChip
                      task={item.task}
                      timeFormat={timeFormat}
                      showTime={false}
                      onOpen={() => onOpenTask(item.task)}
                      style={styles.taskChip}
                    />
                  </View>
                )}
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

function formatGridTime(item: GridItem, timeFormat: TimeFormat) {
  const start = gridItemStart(item);
  return start ? formatTime(start, timeFormat) : "Jour";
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

const skeletonDays = [
  { key: "w1", rows: ["e1", "e2"] },
  { key: "w2", rows: ["e3"] },
  { key: "w3", rows: ["e4", "e5"] },
];

export function WeekAgendaSkeleton() {
  return (
    <View style={styles.agenda}>
      {skeletonDays.map((day) => (
        <View key={day.key} style={styles.section}>
          <View style={[styles.sectionHeader, styles.skeletonHeader]}>
            <SkeletonLine variant="headline" width={104} />
            <SkeletonLine variant="subheadline" width={56} />
          </View>
          {day.rows.map((key, index) => (
            <AgendaRowSkeleton key={key} index={index} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  agenda: {
    gap: spacing[6],
    paddingHorizontal: spacing[4],
  },
  past: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    alignSelf: "flex-start",
    paddingVertical: spacing[1],
  },
  pressed: {
    opacity: 0.6,
  },
  pastLabel: {
    fontWeight: "500",
  },
  section: {
    gap: spacing[2],
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing[2],
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  taskTime: {
    width: 44,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  taskChip: {
    flex: 1,
    minHeight: 36,
  },
  sectionLabel: {
    fontWeight: "600",
  },
  skeletonHeader: {
    alignItems: "center",
  },
});
