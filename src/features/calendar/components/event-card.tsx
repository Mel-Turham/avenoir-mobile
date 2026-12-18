import { Pressable, StyleSheet, View } from "react-native";

import type { TimeFormat } from "@/features/settings";
import { Skeleton, SkeletonLine } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { AvatarStack } from "@/shared/components/molecules/avatar-stack";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { formatDuration, formatTime } from "../helpers/dates";
import { eventMinutes } from "../helpers/events";
import { members } from "../helpers/members";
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
  const cancelled = event.status === "cancelled";
  const people = members.filter((member) =>
    event.attendeeIds.includes(member.id),
  );
  const detail = [
    event.allDay ? null : formatDuration(eventMinutes(event)),
    event.location,
  ]
    .filter(Boolean)
    .join(" · ");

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
            <ThemedText variant="footnote" style={styles.start}>
              {formatTime(event.start, timeFormat)}
            </ThemedText>
            <ThemedText variant="caption1" tone="muted">
              {formatTime(event.end, timeFormat)}
            </ThemedText>
          </>
        )}
      </View>
      <View style={[styles.card, { backgroundColor: tone.fill }]}>
        <View style={[styles.bar, { backgroundColor: tone.accent }]} />
        <ThemedText
          variant="subheadline"
          numberOfLines={2}
          style={[
            styles.title,
            { color: tone.title },
            cancelled && styles.cancelled,
          ]}
        >
          {event.title}
        </ThemedText>
        {event.description ? (
          <ThemedText
            variant="footnote"
            numberOfLines={2}
            style={{ color: tone.detail }}
          >
            {event.description}
          </ThemedText>
        ) : null}
        {detail || people.length > 1 ? (
          <View style={styles.footer}>
            <ThemedText
              variant="caption1"
              numberOfLines={1}
              style={[styles.detail, { color: tone.detail }]}
            >
              {detail}
            </ThemedText>
            {people.length > 1 ? (
              <AvatarStack people={people} max={3} size={20} />
            ) : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const agendaWidths = ["72%", "58%", "80%", "64%"] as const;

export function AgendaRowSkeleton({ index }: { index: number }) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.time}>
        <SkeletonLine variant="footnote" width={36} />
        <SkeletonLine variant="caption1" width={30} />
      </View>
      <View style={[styles.card, { backgroundColor: colors.muted }]}>
        <Skeleton width={3} style={styles.bar} />
        <SkeletonLine
          variant="subheadline"
          width={agendaWidths[index % agendaWidths.length]}
        />
        <SkeletonLine variant="caption1" width="42%" />
      </View>
    </View>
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
    alignSelf: "flex-start",
    alignItems: "flex-end",
    paddingTop: 10,
  },
  start: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  card: {
    flex: 1,
    gap: 4,
    paddingLeft: 14,
    paddingRight: spacing[3],
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderCurve: "continuous",
    overflow: "hidden",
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
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: 2,
  },
  detail: {
    flex: 1,
  },
  cancelled: {
    textDecorationLine: "line-through",
  },
});
