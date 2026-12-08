import { SymbolView } from "expo-symbols";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

import { useReveal, useRevealValue } from "../helpers/use-reveal";

type EventColor = "primary" | "indigo" | "green" | "orange";

type DayEvent = {
  key: string;
  title: string;
  detail: string;
  start: number;
  end: number;
  color: EventColor;
  icon?: Glyph;
  badge?: string;
};

const week = [
  { key: "mon", letter: "L", day: 7, busy: true },
  { key: "tue", letter: "M", day: 8, busy: true },
  { key: "wed", letter: "M", day: 9, busy: false },
  { key: "thu", letter: "J", day: 10, busy: true },
  { key: "fri", letter: "V", day: 11, busy: false },
  { key: "sat", letter: "S", day: 12, busy: true },
  { key: "sun", letter: "D", day: 13, busy: false },
];
const today = 8;

const todos = [
  { key: "rent", title: "Payer le loyer", done: true },
  { key: "mom", title: "Appeler maman", done: false },
];

const firstHour = 10;
const lastHour = 18;
const hours = Array.from(
  { length: lastHour - firstHour + 1 },
  (_, index) => firstHour + index,
);
const now = 11 + 40 / 60;
const gutter = 44;

const events: DayEvent[] = [
  {
    key: "review",
    title: "Point avec Sarah",
    detail: "10:00 – 11:00 · Café du coin",
    start: 10,
    end: 11,
    color: "primary",
  },
  {
    key: "lunch",
    title: "Déjeuner avec Camille",
    detail: "12:30 – 13:30 · Chez Lina",
    start: 12.5,
    end: 13.5,
    color: "orange",
    badge: "Dans 50 min",
  },
  {
    key: "focus",
    title: "Concentration",
    detail: "14:00 – 16:00 · Notifications en pause",
    start: 14,
    end: 16,
    color: "indigo",
    icon: { ios: "moon.fill", android: "dark_mode" },
  },
  {
    key: "call",
    title: "Séance de sport",
    detail: "17:00 – 18:00 · Salle",
    start: 17,
    end: 18,
    color: "green",
  },
];

function EventBlock({
  event,
  index,
  hourHeight,
  active,
}: {
  event: DayEvent;
  index: number;
  hourHeight: number;
  active: boolean;
}) {
  const { colors } = useTheme();
  const tint =
    event.color === "primary" ? colors.primary : colors.system[event.color];
  const revealStyle = useReveal(active, 220 + index * 110, 10);
  const blockHeight = (event.end - event.start) * hourHeight - 2;
  const compact = blockHeight < 44;

  return (
    <Animated.View
      style={[
        styles.event,
        {
          top: (event.start - firstHour) * hourHeight + 1,
          height: blockHeight,
          backgroundColor: withAlpha(tint, 0.16),
        },
        revealStyle,
      ]}
    >
      <View style={styles.eventText}>
        <View style={styles.eventTitleRow}>
          <ThemedText
            variant="footnote"
            numberOfLines={1}
            style={[styles.eventTitle, { color: tint }]}
          >
            {event.title}
          </ThemedText>
          {event.icon ? (
            <SymbolView name={event.icon} size={12} tintColor={tint} />
          ) : null}
          {event.badge ? (
            <View style={[styles.badge, { backgroundColor: tint }]}>
              <ThemedText
                variant="caption2"
                style={[styles.badgeText, { color: colors.primaryForeground }]}
              >
                {event.badge}
              </ThemedText>
            </View>
          ) : null}
        </View>
        {compact ? null : (
          <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
            {event.detail}
          </ThemedText>
        )}
      </View>
    </Animated.View>
  );
}

export function DayTimeline({ active }: { active: boolean }) {
  const { height } = useWindowDimensions();
  const { colors } = useTheme();
  const headerStyle = useReveal(active, 0, 8);
  const nowValue = useRevealValue(active, 700);
  const todosStyle = useReveal(active, 120, 8);
  const gridHeight = height * 0.5 - 176;
  const hourHeight = gridHeight / (lastHour - firstHour);

  const nowStyle = useAnimatedStyle(() => ({
    opacity: nowValue.value,
    transform: [{ scaleX: 0.2 + nowValue.value * 0.8 }],
  }));

  return (
    <View style={styles.container}>
      <Surface style={styles.card}>
        <Animated.View style={[styles.week, headerStyle]}>
          {week.map((item) => {
            const selected = item.day === today;
            return (
              <View key={item.key} style={styles.weekDay}>
                <ThemedText variant="caption2" tone="muted">
                  {item.letter}
                </ThemedText>
                <View
                  style={[
                    styles.weekNumber,
                    selected && { backgroundColor: colors.primary },
                  ]}
                >
                  <ThemedText
                    variant="subheadline"
                    style={[
                      styles.weekNumberText,
                      selected && { color: colors.primaryForeground },
                    ]}
                  >
                    {item.day}
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.weekDot,
                    {
                      backgroundColor: item.busy
                        ? colors.mutedForeground
                        : "transparent",
                    },
                  ]}
                />
              </View>
            );
          })}
        </Animated.View>

        <Animated.View style={[styles.todos, todosStyle]}>
          {todos.map((todo) => (
            <View
              key={todo.key}
              style={[styles.todo, { backgroundColor: colors.muted }]}
            >
              <SymbolView
                name={
                  todo.done
                    ? { ios: "checkmark.circle.fill", android: "check_circle" }
                    : { ios: "circle", android: "radio_button_unchecked" }
                }
                size={14}
                tintColor={todo.done ? colors.primary : colors.mutedForeground}
              />
              <ThemedText
                variant="caption1"
                numberOfLines={1}
                style={[
                  styles.todoText,
                  todo.done && {
                    color: colors.mutedForeground,
                    textDecorationLine: "line-through",
                  },
                ]}
              >
                {todo.title}
              </ThemedText>
            </View>
          ))}
        </Animated.View>

        <View style={{ height: gridHeight }}>
          {hours.map((hour) => (
            <View
              key={hour}
              style={[styles.hourRow, { top: (hour - firstHour) * hourHeight }]}
            >
              <ThemedText
                variant="caption2"
                tone="muted"
                style={styles.hourLabel}
              >
                {`${hour}:00`}
              </ThemedText>
              <View
                style={[styles.hourLine, { backgroundColor: colors.border }]}
              />
            </View>
          ))}

          <View style={[styles.events, { height: gridHeight }]}>
            {events.map((event, index) => (
              <EventBlock
                key={event.key}
                event={event}
                index={index}
                hourHeight={hourHeight}
                active={active}
              />
            ))}
          </View>

          <Animated.View
            style={[
              styles.now,
              { top: (now - firstHour) * hourHeight - 4 },
              nowStyle,
            ]}
          >
            <View
              style={[styles.nowDot, { backgroundColor: colors.system.red }]}
            />
            <View
              style={[styles.nowLine, { backgroundColor: colors.system.red }]}
            />
          </Animated.View>
        </View>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    paddingHorizontal: spacing[6],
  },
  card: {
    gap: spacing[3],
    padding: spacing[4],
  },
  week: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  weekDay: {
    alignItems: "center",
    gap: 2,
  },
  weekNumber: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  weekNumberText: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  weekDot: {
    width: 4,
    height: 4,
    borderRadius: radius.full,
  },
  todos: {
    flexDirection: "row",
    gap: spacing[2],
  },
  todo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1.5],
    borderRadius: radius.md,
    borderCurve: "continuous",
  },
  todoText: {
    flexShrink: 1,
    fontWeight: "500",
  },
  badge: {
    marginLeft: "auto",
    paddingHorizontal: spacing[1.5],
    paddingVertical: 1,
    borderRadius: radius.full,
  },
  badgeText: {
    fontWeight: "700",
  },
  hourRow: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    marginTop: -6,
  },
  hourLabel: {
    width: gutter,
    fontVariant: ["tabular-nums"],
  },
  hourLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  events: {
    position: "absolute",
    top: 0,
    left: gutter,
    right: 0,
  },
  event: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    borderRadius: radius.md,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  eventText: {
    flex: 1,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    gap: 1,
  },
  eventTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  eventTitle: {
    fontWeight: "600",
    flexShrink: 1,
  },
  now: {
    position: "absolute",
    left: gutter - 4,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    transformOrigin: "left",
  },
  nowDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
  },
  nowLine: {
    flex: 1,
    height: 1.5,
  },
});
