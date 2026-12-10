import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";

import type { ChatFilter } from "../types";

const labels: Record<ChatFilter, string> = {
  all: "Toutes",
  direct: "Directs",
  group: "Groupes",
};

export function ChatFilterChips({
  value,
  onChange,
}: {
  value: ChatFilter;
  onChange: (value: ChatFilter) => void;
}) {
  const { colors, scheme } = useTheme();

  return (
    <View style={styles.row} accessibilityRole="tablist">
      {(Object.keys(labels) as ChatFilter[]).map((key) => {
        const active = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) Haptics.selectionAsync();
              onChange(key);
            }}
            style={[
              styles.chip,
              {
                backgroundColor: active
                  ? withAlpha(colors.primary, 0.14)
                  : groupedFill[scheme],
              },
            ]}
          >
            <ThemedText
              variant="subheadline"
              style={[
                styles.label,
                { color: active ? colors.primary : colors.foreground },
              ]}
            >
              {labels[key]}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing[2],
  },
  chip: {
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  label: {
    fontWeight: "600",
  },
});
