import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { isTaskCompleted, type Task } from "@/features/tasks";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";

import { isToday, weekdayLetters } from "../helpers/dates";
import { dayItems } from "../helpers/events";
import type { CalendarEvent } from "../types";
import { eventTone } from "./event-tone";

type MonthViewProps = {
  availableHeight?: number;
  month: Date;
  weeks: Date[][];
  events: CalendarEvent[];
  tasks: Task[];
  weekendDays: number[];
  onSelectDay: (day: Date) => void;
};

const visibleChips = 4;

export function MonthView({
  month,
  weeks,
  events,
  tasks,
  weekendDays,
  onSelectDay,
  availableHeight,
}: MonthViewProps) {
  const [headerHeight, setHeaderHeight] = useState(0);
  const rowHeight =
    availableHeight === undefined
      ? 122
      : Math.max(
          96,
          Math.floor((availableHeight - headerHeight) / weeks.length),
        );
  const { colors, scheme } = useTheme();
  const grid = withAlpha(colors.foreground, scheme === "dark" ? 0.16 : 0.12);

  return (
    <View style={styles.month}>
      <View
        style={styles.row}
        onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
      >
        {weeks[0].map((day) => (
          <ThemedText
            key={day.getDay()}
            variant="caption2"
            tone="muted"
            style={styles.weekday}
          >
            {weekdayLetters[day.getDay()]}
          </ThemedText>
        ))}
      </View>
      {weeks.map((week, weekIndex) => (
        <View
          key={week[0].toISOString()}
          style={[
            styles.row,
            styles.week,
            weekIndex === weeks.length - 1 && styles.lastWeek,
            { borderColor: grid },
          ]}
        >
          {week.map((day, index) => {
            const inMonth = day.getMonth() === month.getMonth();
            const today = isToday(day);
            const weekend = weekendDays.includes(day.getDay());
            const items = inMonth ? dayItems(events, tasks, day) : [];
            const extra = items.length - visibleChips;
            return (
              <Pressable
                key={day.toISOString()}
                accessibilityRole="button"
                accessibilityLabel={`${day.getDate()}, ${items.length} éléments`}
                onPress={() => onSelectDay(day)}
                style={[
                  styles.cell,
                  index < week.length - 1 && styles.divided,
                  { borderColor: grid, minHeight: rowHeight },
                ]}
              >
                <View
                  style={[
                    styles.number,
                    today && { backgroundColor: colors.primary },
                  ]}
                >
                  <ThemedText
                    variant="body"
                    style={[
                      styles.numberText,
                      {
                        color: today
                          ? colors.primaryForeground
                          : !inMonth || weekend
                            ? colors.mutedForeground
                            : colors.foreground,
                      },
                      !inMonth && styles.outside,
                    ]}
                  >
                    {day.getDate()}
                  </ThemedText>
                </View>
                <View style={styles.chips}>
                  {items.slice(0, visibleChips).map((item) => {
                    if (item.type === "task") {
                      const done = isTaskCompleted(item.task);
                      return (
                        <View
                          key={item.task.id}
                          style={[
                            styles.chip,
                            styles.taskChip,
                            { backgroundColor: groupedFill[scheme] },
                          ]}
                        >
                          <View
                            style={[
                              styles.taskDot,
                              { borderColor: colors.mutedForeground },
                              done && {
                                backgroundColor: colors.mutedForeground,
                              },
                            ]}
                          />
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.chipText,
                              styles.taskText,
                              {
                                color: done
                                  ? colors.mutedForeground
                                  : colors.foreground,
                              },
                              done && styles.done,
                            ]}
                          >
                            {item.task.title}
                          </Text>
                        </View>
                      );
                    }
                    const { event } = item;
                    const tone = eventTone(colors, scheme, event.categoryId);
                    return (
                      <View
                        key={event.id}
                        style={[styles.chip, { backgroundColor: tone.fill }]}
                      >
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.chipText,
                            { color: colors.foreground },
                          ]}
                        >
                          {event.title}
                        </Text>
                      </View>
                    );
                  })}
                  {extra > 0 ? (
                    <Text
                      style={[styles.more, { color: colors.mutedForeground }]}
                    >
                      +{extra}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  month: {
    paddingHorizontal: spacing[1],
  },
  week: {
    borderTopWidth: 1,
  },
  lastWeek: {
    borderBottomWidth: 1,
  },
  divided: {
    borderRightWidth: 1,
  },
  row: {
    flexDirection: "row",
  },
  weekday: {
    flex: 1,
    textAlign: "center",
    fontWeight: "600",
    paddingBottom: spacing[2],
  },
  cell: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 1.5,
    paddingTop: spacing[1],
    paddingBottom: spacing[1.5],
  },
  number: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  outside: {
    opacity: 0.5,
  },
  chips: {
    alignSelf: "stretch",
    gap: 2.5,
  },
  chip: {
    borderRadius: 4,
    paddingHorizontal: 3.5,
    paddingVertical: 2.5,
  },
  chipText: {
    fontSize: 10.5,
    fontWeight: "500",
  },
  taskChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  taskDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    borderWidth: 1,
  },
  taskText: {
    flex: 1,
  },
  done: {
    textDecorationLine: "line-through",
  },
  more: {
    fontSize: 10.5,
    fontWeight: "500",
    paddingHorizontal: 3,
  },
});
