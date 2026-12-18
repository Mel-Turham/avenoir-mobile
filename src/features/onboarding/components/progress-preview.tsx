import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import {
  type HatchedBar,
  HatchedBarChart,
} from "@/shared/components/molecules/hatched-bar-chart";
import { spacing } from "@/shared/theme";
import { StackedCard, stackedCardHeight } from "./stacked-card";

const week: HatchedBar[] = [
  { key: "mon", label: "L", value: 3 },
  { key: "tue", label: "M", value: 5 },
  { key: "wed", label: "M", value: 2 },
  { key: "thu", label: "J", value: 6 },
  { key: "fri", label: "V", value: 4, current: true },
  { key: "sat", label: "S", value: 3 },
  { key: "sun", label: "D", value: 2 },
];

const total = week.reduce((sum, bar) => sum + bar.value, 0);

export function ProgressPreview({
  active,
  height,
}: {
  active: boolean;
  height: number;
}) {
  return (
    <StackedCard active={active} height={height} style={styles.card}>
      <View style={styles.head}>
        <View style={styles.headText}>
          <ThemedText variant="footnote" tone="muted">
            Cette semaine
          </ThemedText>
          <ThemedText variant="title2" style={styles.total}>
            {`${total} tâches accomplies`}
          </ThemedText>
          <ThemedText variant="footnote" tone="muted">
            4 de plus que la semaine dernière
          </ThemedText>
        </View>
      </View>
      <HatchedBarChart
        bars={week}
        step={2}
        plotHeight={Math.max(150, stackedCardHeight(height) - 170)}
        formatTick={(value) => String(Math.round(value))}
        formatValue={(value) => `${value} tâche${value > 1 ? "s" : ""}`}
      />
    </StackedCard>
  );
}

const styles = StyleSheet.create({
  card: {
    justifyContent: "space-between",
    gap: spacing[4],
    padding: spacing[5],
    paddingTop: spacing[6],
  },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  headText: {
    flex: 1,
    gap: 2,
  },
  total: {
    fontWeight: "700",
  },
});
