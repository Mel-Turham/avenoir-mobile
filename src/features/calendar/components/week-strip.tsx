import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { isSameDay, isToday, weekdayLetters } from "../helpers/dates";

type WeekStripProps = {
  days: Date[];
  selected: Date;
  counts: number[];
  onSelect: (day: Date) => void;
};

const dotKeys = ["a", "b", "c", "d"];

export function WeekStrip({
  days,
  selected,
  counts,
  onSelect,
}: WeekStripProps) {
  const { colors, scheme } = useTheme();

  return (
    <View style={styles.strip}>
      {days.map((day, index) => {
        const active = isSameDay(day, selected);
        const today = isToday(day);
        const dots = Math.min(counts[index] ?? 0, 4);
        return (
          <Pressable
            key={day.toISOString()}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={day.toDateString()}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(day);
            }}
            style={styles.cell}
          >
            <View
              style={[
                styles.pill,
                {
                  backgroundColor: active
                    ? colors.primary
                    : groupedFill[scheme],
                },
              ]}
            >
              <ThemedText
                variant="caption2"
                style={[
                  styles.letter,
                  {
                    color: active
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                  },
                ]}
              >
                {weekdayLetters[day.getDay()]}
              </ThemedText>
              <ThemedText
                variant="title3"
                style={[
                  styles.number,
                  {
                    color: active
                      ? colors.primaryForeground
                      : today
                        ? colors.primary
                        : colors.foreground,
                  },
                ]}
              >
                {day.getDate()}
              </ThemedText>
            </View>
            <View style={styles.dots}>
              {dotKeys.slice(0, dots).map((dot) => (
                <View
                  key={dot}
                  style={[
                    styles.dot,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : colors.mutedForeground,
                    },
                  ]}
                />
              ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    gap: 6,
  },
  cell: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  pill: {
    alignSelf: "stretch",
    alignItems: "center",
    paddingVertical: spacing[2],
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  letter: {
    fontWeight: "600",
  },
  number: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  dots: {
    flexDirection: "row",
    gap: 3,
    height: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
