import { Pressable, StyleSheet, View } from "react-native";

import type { TimeFormat } from "@/features/settings";
import type { Task } from "@/features/tasks";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { AvatarStack } from "@/shared/components/molecules/avatar-stack";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { formatTime, isSameDay, minutesOfDay } from "../helpers/dates";
import { layoutDay } from "../helpers/events";
import { members } from "../helpers/members";
import type { CalendarEvent } from "../types";
import { eventTone } from "./event-tone";
import { TaskChip } from "./task-chip";

export const hourHeight = 60;
const gutter = 52;

type DayTimelineProps = {
  day: Date;
  events: CalendarEvent[];
  tasks: Task[];
  timeFormat: TimeFormat;
  now: Date;
  onOpen: (event: CalendarEvent) => void;
  onOpenTask: (task: Task) => void;
  onCreate: (start: Date) => void;
};

export function DayTimeline({
  day,
  events,
  timeFormat,
  now,
  tasks,
  onOpen,
  onOpenTask,
  onCreate,
}: DayTimelineProps) {
  const { colors, scheme } = useTheme();
  const positioned = layoutDay(events, tasks, day);
  const showNow = isSameDay(day, now);
  const nowTop = (minutesOfDay(now) / 60) * hourHeight;
  const hours = Array.from({ length: 24 }, (_, hour) => hour);

  function hourDate(hour: number) {
    const date = new Date(day);
    date.setHours(hour, 0, 0, 0);
    return date;
  }

  return (
    <View style={[styles.grid, { height: hours.length * hourHeight }]}>
      {hours.map((hour) => (
        <Pressable
          key={hour}
          accessibilityRole="button"
          accessibilityLabel={`Créer un événement à ${formatTime(hourDate(hour), timeFormat)}`}
          onPress={() => onCreate(hourDate(hour))}
          style={[styles.hour, { top: hour * hourHeight }]}
        >
          <ThemedText variant="caption2" tone="muted" style={styles.hourLabel}>
            {hour === 0 ? "" : formatTime(hourDate(hour), timeFormat)}
          </ThemedText>
          <View style={[styles.hourRule, { backgroundColor: colors.border }]} />
        </Pressable>
      ))}

      <View style={styles.lane} pointerEvents="box-none">
        {positioned.map(({ item, top, height, column, columns }) => {
          const frame = {
            top: (top / 60) * hourHeight + 1,
            left: `${(column / columns) * 100}%`,
            width: `${100 / columns}%`,
          } as const;
          if (item.type === "task") {
            return (
              <TaskChip
                key={item.task.id}
                task={item.task}
                timeFormat={timeFormat}
                showTime={columns === 1}
                onOpen={() => onOpenTask(item.task)}
                style={{
                  ...styles.slot,
                  ...frame,
                  height: Math.max((height / 60) * hourHeight - 2, 26),
                }}
              />
            );
          }
          const { event } = item;
          const tone = eventTone(colors, scheme, event.categoryId);
          const blockHeight = Math.max((height / 60) * hourHeight - 2, 22);
          const compact = blockHeight < 44;
          const people = members.filter((member) =>
            event.attendeeIds.includes(member.id),
          );
          const showPeople = people.length > 1 && columns === 1;
          const showDescription =
            Boolean(event.description) && blockHeight >= 100;
          const range = `${formatTime(event.start, timeFormat)} – ${formatTime(event.end, timeFormat)}`;
          return (
            <Pressable
              key={event.id}
              accessibilityRole="button"
              accessibilityLabel={`${event.title}, ${range}`}
              onPress={() => onOpen(event)}
              style={({ pressed }) => [
                styles.block,
                compact && styles.compact,
                {
                  ...frame,
                  height: blockHeight,
                  backgroundColor: pressed ? tone.strong : tone.fill,
                },
                event.status === "cancelled" && styles.faded,
              ]}
            >
              <View style={[styles.bar, { backgroundColor: tone.accent }]} />
              {compact ? (
                <ThemedText variant="footnote" numberOfLines={1}>
                  <ThemedText
                    variant="footnote"
                    style={[
                      styles.title,
                      { color: tone.title },
                      event.status === "cancelled" && styles.cancelled,
                    ]}
                  >
                    {event.title}
                  </ThemedText>
                  <ThemedText variant="footnote" style={{ color: tone.detail }}>
                    {"  "}
                    {formatTime(event.start, timeFormat)}
                  </ThemedText>
                </ThemedText>
              ) : (
                <>
                  <ThemedText
                    variant="footnote"
                    numberOfLines={blockHeight >= 100 ? 2 : 1}
                    style={[
                      styles.title,
                      { color: tone.title },
                      event.status === "cancelled" && styles.cancelled,
                    ]}
                  >
                    {event.title}
                  </ThemedText>
                  {showDescription ? (
                    <ThemedText
                      variant="caption1"
                      numberOfLines={blockHeight >= 150 ? 2 : 1}
                      style={{ color: tone.detail }}
                    >
                      {event.description}
                    </ThemedText>
                  ) : null}
                  <View style={styles.footer}>
                    <ThemedText
                      variant="caption1"
                      numberOfLines={1}
                      style={[styles.range, { color: tone.detail }]}
                    >
                      {range}
                    </ThemedText>
                    {showPeople ? (
                      <AvatarStack people={people} max={3} size={20} />
                    ) : null}
                  </View>
                </>
              )}
            </Pressable>
          );
        })}
      </View>

      {showNow ? (
        <View
          pointerEvents="none"
          style={[styles.now, { top: nowTop - 9 }]}
          accessibilityLabel={`Maintenant, ${formatTime(now, timeFormat)}`}
        >
          <View
            style={[styles.nowPill, { backgroundColor: colors.system.red }]}
          >
            <ThemedText variant="caption2" style={styles.nowText}>
              {formatTime(now, timeFormat)}
            </ThemedText>
          </View>
          <View
            style={[styles.nowRule, { backgroundColor: colors.system.red }]}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    marginHorizontal: spacing[4],
  },
  hour: {
    position: "absolute",
    left: 0,
    right: 0,
    height: hourHeight,
    flexDirection: "row",
  },
  hourLabel: {
    width: gutter,
    marginTop: -6,
    paddingRight: spacing[2],
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  hourRule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  lane: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: gutter + 4,
    right: 0,
  },
  slot: {
    position: "absolute",
    marginRight: 2,
  },
  block: {
    position: "absolute",
    paddingLeft: 14,
    paddingRight: spacing[2],
    paddingVertical: spacing[1.5],
    gap: 2,
    borderRadius: radius.sm,
    borderCurve: "continuous",
    marginRight: 2,
    overflow: "hidden",
  },
  compact: {
    justifyContent: "center",
    paddingVertical: 0,
  },
  faded: {
    opacity: 0.6,
  },
  bar: {
    position: "absolute",
    top: 5,
    bottom: 5,
    left: 5,
    width: 3,
    borderRadius: 1.5,
  },
  title: {
    fontWeight: "600",
  },
  cancelled: {
    textDecorationLine: "line-through",
  },
  footer: {
    marginTop: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  range: {
    flex: 1,
    fontVariant: ["tabular-nums"],
  },
  now: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 18,
    flexDirection: "row",
    alignItems: "center",
  },
  nowPill: {
    width: gutter - 6,
    alignItems: "center",
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  nowText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  nowRule: {
    flex: 1,
    height: 1.5,
    marginLeft: 6,
  },
});
