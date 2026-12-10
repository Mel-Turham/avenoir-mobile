import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";

import { isSameDay, isToday, weekdayLetters } from "../helpers/dates";

type WeekStripProps = {
  days: Date[];
  selected: Date;
  counts: number[];
  onSelect: (day: Date) => void;
};

export function WeekStrip({
  days,
  selected,
  counts,
  onSelect,
}: WeekStripProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.strip}>
      {days.map((day, index) => {
        const active = isSameDay(day, selected);
        const today = isToday(day);
        const busy = (counts[index] ?? 0) > 0;
        const fill = active
          ? today
            ? colors.primary
            : colors.foreground
          : "transparent";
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
            <ThemedText
              variant="caption2"
              style={[
                styles.letter,
                { color: today ? colors.primary : colors.mutedForeground },
              ]}
            >
              {weekdayLetters[day.getDay()]}
            </ThemedText>
            <View style={[styles.number, { backgroundColor: fill }]}>
              <ThemedText
                variant="title3"
                style={[
                  styles.numberText,
                  {
                    color: active
                      ? colors.background
                      : today
                        ? colors.primary
                        : colors.foreground,
                  },
                ]}
              >
                {day.getDate()}
              </ThemedText>
            </View>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: busy
                    ? colors.mutedForeground
                    : "transparent",
                },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
  },
  cell: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  letter: {
    fontWeight: "600",
  },
  number: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: {
    fontVariant: ["tabular-nums"],
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
