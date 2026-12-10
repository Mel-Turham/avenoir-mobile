import { SymbolView } from "expo-symbols";
import { Platform, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { type SystemColor, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

export type Kpi = {
  key: string;
  label: string;
  value: string;
  caption: string;
  icon: Glyph;
  color: SystemColor;
};

const roundedFont = Platform.select({
  ios: "ui-rounded",
  default: undefined,
});

type KpiGridProps = {
  items: Kpi[];
};

export function KpiGrid({ items }: KpiGridProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <Surface key={item.key} style={styles.tile}>
          <View style={styles.label}>
            <SymbolView
              name={item.icon}
              size={18}
              tintColor={colors.system[item.color]}
            />
            <ThemedText
              variant="subheadline"
              numberOfLines={1}
              style={[styles.labelText, { color: colors.system[item.color] }]}
            >
              {item.label}
            </ThemedText>
          </View>
          <View>
            <ThemedText variant="title1" style={styles.value}>
              {item.value}
            </ThemedText>
            <ThemedText variant="caption1" tone="muted">
              {item.caption}
            </ThemedText>
          </View>
        </Surface>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[3],
  },
  tile: {
    flexBasis: "45%",
    flexGrow: 1,
    gap: 10,
    padding: 14,
  },
  label: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  labelText: {
    flex: 1,
    fontWeight: "600",
  },
  value: {
    fontFamily: roundedFont,
    fontWeight: "600",
  },
});
