import * as Haptics from "expo-haptics";
import { Pressable, ScrollView, StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";

export type StatusFilter = "all" | "available" | "busy" | "away";

const labels: Record<StatusFilter, string> = {
  all: "Tous",
  available: "Disponibles",
  busy: "Occupés",
  away: "Absents",
};

export function StatusChips({
  value,
  counts,
  onChange,
}: {
  value: StatusFilter;
  counts: Record<StatusFilter, number>;
  onChange: (value: StatusFilter) => void;
}) {
  const { colors, scheme } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}
    >
      {(Object.keys(labels) as StatusFilter[]).map((key) => {
        const active = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) Haptics.selectionAsync();
              onChange(key);
            }}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : groupedFill[scheme],
              },
            ]}
          >
            <ThemedText
              variant="subheadline"
              style={[
                styles.label,
                {
                  color: active ? colors.primaryForeground : colors.foreground,
                },
              ]}
            >
              {labels[key]}
            </ThemedText>
            <ThemedText
              variant="footnote"
              style={{
                color: active
                  ? withAlpha(colors.primaryForeground, 0.8)
                  : colors.mutedForeground,
              }}
            >
              {counts[key]}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginHorizontal: -spacing[4],
    flexGrow: 0,
  },
  row: {
    gap: spacing[2],
    paddingHorizontal: spacing[4],
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  label: {
    fontWeight: "500",
  },
});
