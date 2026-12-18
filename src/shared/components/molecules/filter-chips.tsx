import * as Haptics from "expo-haptics";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, screenPadding, spacing } from "@/shared/theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";

export type FilterChipOption<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

type FilterChipsProps<T extends string> = {
  options: FilterChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  scrollable?: boolean;
  solid?: boolean;
};

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  scrollable = false,
  solid = false,
}: FilterChipsProps<T>) {
  const { colors, scheme } = useTheme();

  const chips = options.map((option) => {
    const active = option.value === value;
    const tint = active
      ? solid
        ? colors.primaryForeground
        : colors.primary
      : colors.foreground;
    return (
      <Pressable
        key={option.value}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={
          option.count === undefined
            ? option.label
            : `${option.label}, ${option.count}`
        }
        onPress={() => {
          if (active) return;
          Haptics.selectionAsync();
          onChange(option.value);
        }}
        style={[
          styles.chip,
          {
            backgroundColor: active
              ? solid
                ? colors.primary
                : withAlpha(colors.primary, 0.14)
              : groupedFill[scheme],
          },
        ]}
      >
        <ThemedText
          variant="subheadline"
          style={[
            styles.label,
            { color: tint, fontWeight: solid ? "500" : "600" },
          ]}
        >
          {option.label}
        </ThemedText>
        {option.count === undefined ? null : (
          <ThemedText
            variant="footnote"
            style={[
              styles.count,
              {
                color: active ? withAlpha(tint, 0.8) : colors.mutedForeground,
              },
            ]}
          >
            {option.count}
          </ThemedText>
        )}
      </Pressable>
    );
  });

  if (!scrollable) {
    return (
      <View style={styles.row} accessibilityRole="tablist">
        {chips}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing[2],
  },
  scroll: {
    marginHorizontal: -screenPadding,
    flexGrow: 0,
  },
  content: {
    gap: spacing[2],
    paddingHorizontal: screenPadding,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
    borderCurve: "continuous",
  },
  label: {
    fontWeight: "500",
  },
  count: {
    fontVariant: ["tabular-nums"],
  },
});
