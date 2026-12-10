import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { BarChart } from "@/shared/components/molecules/bar-chart";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { roundedFont } from "../helpers/format";
import type { WeekDay } from "../types";
import { HomeCard } from "./home-card";
import { LoadRing } from "./load-ring";

type WeekLoadCardProps = {
  days: WeekDay[];
  summary: {
    planned: string;
    capacity: string;
    load: number;
    events: number;
    openTasks: number;
  };
};

export function WeekLoadCard({ days, summary }: WeekLoadCardProps) {
  const { colors } = useTheme();

  return (
    <HomeCard
      title="Votre semaine"
      subtitle="Temps planifié par jour"
      gap={spacing[4]}
    >
      <View style={styles.load}>
        <LoadRing value={summary.load} />
        <View style={styles.time}>
          <ThemedText variant="title1" style={styles.rounded}>
            {summary.planned}
          </ThemedText>
          <ThemedText variant="footnote" tone="muted">
            sur {summary.capacity} de capacité
          </ThemedText>
        </View>
      </View>
      <BarChart
        data={days.map((day) => ({
          key: day.key,
          label: day.label,
          highlight: day.today,
          segments: [{ key: "hours", value: day.hours, color: colors.primary }],
        }))}
      />
      <View style={styles.footer}>
        <ThemedText variant="footnote" tone="muted">
          <ThemedText variant="footnote" style={styles.medium}>
            {summary.events}
          </ThemedText>{" "}
          événements
        </ThemedText>
        <ThemedText variant="footnote" tone="muted">
          <ThemedText variant="footnote" style={styles.medium}>
            {summary.openTasks}
          </ThemedText>{" "}
          tâches ouvertes
        </ThemedText>
      </View>
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  load: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
  },
  time: {
    gap: spacing[0.5],
  },
  rounded: {
    fontFamily: roundedFont,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  medium: {
    fontWeight: "500",
  },
});
