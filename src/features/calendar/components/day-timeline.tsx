import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import type { TimeFormat } from "@/features/settings";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { formatTime, isSameDay, minutesOfDay } from "../helpers/dates";
import { layoutDay } from "../helpers/events";
import type { CalendarEvent } from "../types";
import { eventTone } from "./event-tone";

export const hourHeight = 60;
const gutter = 52;

type DayTimelineProps = {
  day: Date;
  events: CalendarEvent[];
  timeFormat: TimeFormat;
  now: Date;
  onOpen: (event: CalendarEvent) => void;
  onCreate: (start: Date) => void;
};

export function DayTimeline({
  day,
  events,
  timeFormat,
  now,
  onOpen,
  onCreate,
}: DayTimelineProps) {
  const { colors, scheme } = useTheme();
  const positioned = layoutDay(events, day);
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
        {positioned.map(({ event, top, height, column, columns }) => {
          const tone = eventTone(colors, scheme, event.categoryId);
          const blockHeight = Math.max((height / 60) * hourHeight - 2, 22);
          const compact = blockHeight < 44;
          return (
            <Pressable
              key={event.id}
              accessibilityRole="button"
              accessibilityLabel={event.title}
              onPress={() => onOpen(event)}
              style={({ pressed }) => [
                styles.block,
                {
                  top: (top / 60) * hourHeight + 1,
                  height: blockHeight,
                  left: `${(column / columns) * 100}%`,
                  width: `${100 / columns}%`,
                  backgroundColor: pressed ? tone.strong : tone.fill,
                },
              ]}
            >
              <View style={styles.titleRow}>
                <View style={[styles.dot, { backgroundColor: tone.accent }]} />
                <ThemedText
                  variant="footnote"
                  numberOfLines={1}
                  style={styles.title}
                >
                  {event.title}
                  {compact ? ` · ${formatTime(event.start, timeFormat)}` : ""}
                </ThemedText>
              </View>
              {compact ? null : (
                <View style={styles.meta}>
                  <SymbolView
                    name={{ ios: "clock", android: "schedule" }}
                    size={10}
                    tintColor={colors.mutedForeground}
                  />
                  <ThemedText variant="caption2" tone="muted" numberOfLines={1}>
                    {formatTime(event.start, timeFormat)} –{" "}
                    {formatTime(event.end, timeFormat)}
                  </ThemedText>
                  {event.location ? (
                    <>
                      <SymbolView
                        name={{ ios: "mappin", android: "location_on" }}
                        size={10}
                        tintColor={colors.mutedForeground}
                      />
                      <ThemedText
                        variant="caption2"
                        tone="muted"
                        numberOfLines={1}
                        style={styles.location}
                      >
                        {event.location}
                      </ThemedText>
                    </>
                  ) : null}
                </View>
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
  block: {
    position: "absolute",
    paddingHorizontal: spacing[2],
    paddingVertical: 5,
    gap: 3,
    borderRadius: radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "transparent",
    marginRight: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  title: {
    flex: 1,
    fontWeight: "600",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  location: {
    flexShrink: 1,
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
