import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { BarChart } from "@/shared/components/molecules/bar-chart";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { formatDuration, startOfDay } from "@/shared/utils/time";

type WeekCardProps = {
  weekDays: Date[];
  dailyMinutes: number[];
  total: number;
  now: Date;
};

export function WeekCard({
  weekDays,
  dailyMinutes,
  total,
  now,
}: WeekCardProps) {
  const { colors } = useTheme();
  const today = startOfDay(now).getTime();

  return (
    <Surface style={styles.card}>
      <View style={styles.header}>
        <ThemedText variant="headline">Temps passé</ThemedText>
        <ThemedText variant="footnote" tone="muted">
          {formatDuration(total)}
        </ThemedText>
      </View>
      <BarChart
        height={96}
        data={weekDays.map((day, index) => ({
          key: day.toISOString(),
          label: day
            .toLocaleDateString("fr-FR", { weekday: "narrow" })
            .toUpperCase(),
          highlight: day.getTime() === today,
          accessibilityLabel: `${day.toLocaleDateString("fr-FR", { weekday: "long" })}, ${formatDuration(dailyMinutes[index])}`,
          segments: [
            {
              key: "minutes",
              value: dailyMinutes[index] / 60,
              color: colors.primary,
            },
          ],
        }))}
      />
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[4],
    padding: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
});
