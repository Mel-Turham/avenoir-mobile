import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { BarChart } from "@/shared/components/molecules/bar-chart";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { roundedFont } from "../helpers/format";
import type { SplitDay, WorkCategory } from "../types";
import { HomeCard } from "./home-card";

const chartHeight = 120;

type WeekSplitCardProps = {
  days: SplitDay[];
  categories: WorkCategory[];
  summary: { total: string; peak: string; peakDay: string };
};

export function WeekSplitCard({
  days,
  categories,
  summary,
}: WeekSplitCardProps) {
  const { colors } = useTheme();
  const colorOf = (key: string) => {
    const category = categories.find((item) => item.key === key);
    return category ? colors.system[category.color] : colors.mutedForeground;
  };

  return (
    <HomeCard gap={spacing[4]}>
      <View style={styles.header}>
        <View style={styles.total}>
          <ThemedText variant="footnote" tone="muted">
            Répartition de la semaine
          </ThemedText>
          <ThemedText variant="largeTitle" style={styles.rounded}>
            {summary.total}
          </ThemedText>
        </View>
        <View style={styles.peak}>
          <ThemedText variant="footnote" tone="muted">
            Jour le plus chargé
          </ThemedText>
          <View style={styles.peakValue}>
            <ThemedText variant="title2" tone="primary" style={styles.rounded}>
              {summary.peak}
            </ThemedText>
            <ThemedText variant="footnote" tone="muted">
              {summary.peakDay}
            </ThemedText>
          </View>
        </View>
      </View>
      <BarChart
        height={chartHeight}
        barWidth={26}
        data={days.map((day) => ({
          key: day.key,
          label: day.label,
          segments: day.segments.map((segment) => ({
            key: segment.category,
            value: segment.hours,
            color: colorOf(segment.category),
          })),
        }))}
      />
      <View style={styles.legend}>
        {categories.map((category) => (
          <View key={category.key} style={styles.legendItem}>
            <View
              style={[
                styles.swatch,
                { backgroundColor: colors.system[category.color] },
              ]}
            />
            <ThemedText variant="footnote" tone="muted">
              {category.label}{" "}
              <ThemedText variant="footnote" style={styles.medium}>
                {category.share} %
              </ThemedText>
            </ThemedText>
          </View>
        ))}
      </View>
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  total: {
    gap: spacing[0.5],
  },
  rounded: {
    fontFamily: roundedFont,
    fontWeight: "600",
  },
  peak: {
    alignItems: "flex-end",
    gap: spacing[0.5],
  },
  peakValue: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing[1.5],
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: spacing[2],
    columnGap: 14,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  medium: {
    fontWeight: "500",
  },
});
