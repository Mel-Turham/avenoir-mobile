import { Pressable, StyleSheet, View } from "react-native";

import type { TimeFormat } from "@/features/settings";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { categoryOf } from "../helpers/categories";
import { formatDuration, formatTime } from "../helpers/dates";
import { eventMinutes } from "../helpers/events";
import type { CalendarEvent } from "../types";
import { eventTone } from "./event-tone";

type AgendaRowProps = {
  event: CalendarEvent;
  timeFormat: TimeFormat;
  onPress: () => void;
};

export function AgendaRow({ event, timeFormat, onPress }: AgendaRowProps) {
  const { colors, scheme } = useTheme();
  const tone = eventTone(colors, scheme, event.categoryId);
  const category = categoryOf(event.categoryId);
  const cancelled = event.status === "cancelled";
  const detail = event.allDay
    ? "Toute la journée"
    : formatDuration(eventMinutes(event));

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.time}>
        {event.allDay ? (
          <ThemedText variant="caption1" tone="muted">
            Journée
          </ThemedText>
        ) : (
          <>
            <ThemedText variant="caption1" style={styles.start}>
              {formatTime(event.start, timeFormat)}
            </ThemedText>
            <ThemedText variant="caption2" tone="muted">
              {formatTime(event.end, timeFormat)}
            </ThemedText>
          </>
        )}
      </View>
      <View style={[styles.card, { backgroundColor: tone.fill }]}>
        <ThemedText
          variant="subheadline"
          numberOfLines={1}
          style={[styles.title, cancelled && styles.cancelled]}
        >
          {event.title}
        </ThemedText>
        <ThemedText
          variant="caption1"
          numberOfLines={1}
          style={{ color: tone.accent }}
        >
          {category.name} · {detail}
          {event.location ? ` · ${event.location}` : ""}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  pressed: {
    opacity: 0.7,
  },
  time: {
    width: 44,
    alignItems: "flex-end",
  },
  start: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  card: {
    flex: 1,
    gap: 2,
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  title: {
    fontWeight: "600",
  },
  cancelled: {
    textDecorationLine: "line-through",
  },
});
