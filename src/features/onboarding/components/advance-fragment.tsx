import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { FragmentCard } from "./fragment-card";

const week = [
  { id: "mon", day: "L", height: 44 },
  { id: "tue", day: "M", height: 30 },
  { id: "wed", day: "M", height: 56 },
  { id: "thu", day: "J", height: 38 },
  { id: "fri", day: "V", height: 66 },
];

export function AdvanceFragment() {
  const { colors } = useTheme();
  const today = week.length - 1;

  return (
    <View>
      <FragmentCard style={styles.stats}>
        <ThemedText variant="footnote" tone="muted">
          Temps de concentration protégé
        </ThemedText>
        <View style={styles.total}>
          <ThemedText style={[styles.value, { color: colors.foreground }]}>
            11 h 40
          </ThemedText>
          <ThemedText
            variant="footnote"
            style={[styles.strong, { color: colors.systemText.green }]}
          >
            +3 h
          </ThemedText>
        </View>

        <View style={styles.chart}>
          {week.map((bar, index) => (
            <View key={bar.id} style={styles.column}>
              <View
                style={[
                  styles.bar,
                  {
                    height: bar.height,
                    backgroundColor:
                      index === today ? colors.primary : colors.secondary,
                  },
                ]}
              />
              <ThemedText
                variant="caption1"
                tone={index === today ? "default" : "muted"}
                style={index === today && styles.strong}
              >
                {bar.day}
              </ThemedText>
            </View>
          ))}
        </View>
      </FragmentCard>

      <FragmentCard tone="popover" style={styles.suggestion}>
        <View style={styles.fill}>
          <ThemedText variant="footnote" tone="muted">
            Suggestion pour lundi
          </ThemedText>
          <ThemedText variant="subheadline" style={styles.strong}>
            Bloquer 08:30 – 10:00
          </ThemedText>
        </View>
        <View style={[styles.add, { backgroundColor: colors.primary }]}>
          <ThemedText
            variant="subheadline"
            style={[styles.strong, { color: colors.primaryForeground }]}
          >
            Ajouter
          </ThemedText>
        </View>
      </FragmentCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: {
    gap: spacing[1],
    padding: spacing[5],
    paddingBottom: spacing[10],
  },
  total: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing[2],
  },
  value: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  strong: {
    fontWeight: "600",
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing[3],
    marginTop: spacing[4],
  },
  column: {
    flex: 1,
    alignItems: "center",
    gap: spacing[2],
  },
  bar: {
    alignSelf: "stretch",
    borderRadius: radius.md,
    borderCurve: "continuous",
  },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    marginTop: -spacing[6],
    marginHorizontal: spacing[4],
    borderRadius: radius["2xl"],
    paddingVertical: spacing[3],
  },
  fill: {
    flex: 1,
  },
  add: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[1.5],
  },
});
