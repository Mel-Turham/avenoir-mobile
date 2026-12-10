import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { type SystemColor, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import type { ActivityStats, TaskPriority } from "../types";

const priorityMeta: Record<
  TaskPriority,
  { label: string; color: SystemColor }
> = {
  high: { label: "Haute", color: "red" },
  medium: { label: "Moyenne", color: "orange" },
  low: { label: "Basse", color: "blue" },
};

const size = 96;
const stroke = 10;

export function PerformanceCard({ stats }: { stats: ActivityStats }) {
  const { colors } = useTheme();
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const ring = colors.system.green;

  return (
    <Surface style={styles.card}>
      <View style={styles.ringWrap}>
        <Svg width={size} height={size} style={styles.svg}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={withAlpha(ring, 0.18)}
            strokeWidth={stroke}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={ring}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circumference * stats.completion} ${circumference}`}
            fill="none"
          />
        </Svg>
        <View style={styles.center}>
          <ThemedText variant="title3" style={styles.value}>
            {Math.round(stats.completion * 100)} %
          </ThemedText>
          <ThemedText variant="caption2" tone="muted">
            terminées
          </ThemedText>
        </View>
      </View>

      <View style={styles.bars}>
        {stats.byPriority.map(({ priority, done, total }) => {
          const meta = priorityMeta[priority];
          const tint = colors.system[meta.color];
          return (
            <View key={priority} style={styles.bar}>
              <View style={styles.barLabel}>
                <ThemedText variant="footnote">{meta.label}</ThemedText>
                <ThemedText
                  variant="footnote"
                  tone="muted"
                  style={styles.count}
                >
                  {done}/{total}
                </ThemedText>
              </View>
              <View
                style={[
                  styles.track,
                  { backgroundColor: withAlpha(tint, 0.16) },
                ]}
              >
                <View
                  style={[
                    styles.fill,
                    {
                      backgroundColor: tint,
                      width: `${total ? (done / total) * 100 : 0}%`,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[5],
    padding: spacing[4],
  },
  ringWrap: {
    width: size,
    height: size,
  },
  svg: {
    transform: [{ rotate: "-90deg" }],
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  bars: {
    flex: 1,
    gap: spacing[3],
  },
  bar: {
    gap: spacing[1],
  },
  barLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  count: {
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
});
