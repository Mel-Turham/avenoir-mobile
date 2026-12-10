import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import type { CalendarEvent } from "../types";
import { eventTone } from "./event-tone";

export function AllDayBanner({
  event,
  onPress,
}: {
  event: CalendarEvent;
  onPress: () => void;
}) {
  const { colors, scheme } = useTheme();
  const tone = eventTone(colors, scheme, event.categoryId);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.banner, { backgroundColor: tone.fill }]}
    >
      <ThemedText
        variant="caption1"
        style={[styles.label, { color: tone.accent }]}
      >
        Toute la journée
      </ThemedText>
      <ThemedText variant="footnote" numberOfLines={1} style={styles.title}>
        {event.title}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: radius.md,
    borderCurve: "continuous",
  },
  label: {
    opacity: 0.75,
  },
  title: {
    flex: 1,
    fontWeight: "600",
  },
});
