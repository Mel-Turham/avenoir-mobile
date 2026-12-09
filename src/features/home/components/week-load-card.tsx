import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { roundedFont } from "../helpers/format";
import type { WeekDay } from "../types";
import { HomeCard } from "./home-card";
import { LoadRing } from "./load-ring";

const chartHeight = 110;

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
  const max = Math.max(...days.map((day) => day.hours));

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
      <View style={styles.days}>
        {days.map((day) => (
          <View key={day.key} style={styles.day}>
            <View style={styles.bar}>
              <View
                style={
                  day.hours > 0
                    ? {
                        height: (day.hours / max) * chartHeight,
                        borderRadius: 7,
                        backgroundColor: colors.primary,
                      }
                    : {
                        height: 4,
                        borderRadius: 2,
                        backgroundColor: withAlpha(colors.foreground, 0.08),
                      }
                }
              />
            </View>
            <ThemedText
              variant="caption1"
              tone={day.today ? "primary" : "muted"}
              style={day.today ? styles.today : undefined}
            >
              {day.label}
            </ThemedText>
          </View>
        ))}
      </View>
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
  days: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  day: {
    alignItems: "center",
    gap: spacing[1.5],
  },
  bar: {
    width: 28,
    height: chartHeight,
    justifyContent: "flex-end",
  },
  today: {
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
