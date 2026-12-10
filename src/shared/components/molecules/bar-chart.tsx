import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

export type BarSegment = { key: string; value: number; color: string };

export type BarDatum = {
  key: string;
  label: string;
  segments: BarSegment[];
  highlight?: boolean;
  accessibilityLabel?: string;
};

type BarChartProps = {
  data: BarDatum[];
  height?: number;
  barWidth?: number;
  unit?: string;
};

const steps = [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12];

function scale(peak: number) {
  const step = steps.find((value) => value * 2 >= peak) ?? Math.ceil(peak / 2);
  return { max: step * 2, ticks: [0, step, step * 2] };
}

export function BarChart({
  data,
  height = 110,
  barWidth = 24,
  unit = "h",
}: BarChartProps) {
  const { colors } = useTheme();
  const totals = data.map((day) =>
    day.segments.reduce((sum, segment) => sum + segment.value, 0),
  );
  const { max, ticks } = scale(Math.max(...totals, 1));
  const grid = withAlpha(colors.foreground, 0.08);
  const corner = Math.min(6, barWidth / 2);

  return (
    <View style={styles.root}>
      <View style={styles.plot}>
        <View style={{ height }}>
          {ticks.map((tick) => (
            <View
              key={tick}
              style={[
                styles.line,
                {
                  bottom: (tick / max) * height,
                  backgroundColor:
                    tick === 0 ? withAlpha(colors.foreground, 0.16) : grid,
                },
              ]}
            />
          ))}
          <View style={styles.bars}>
            {data.map((day, index) => (
              <View
                key={day.key}
                accessibilityLabel={day.accessibilityLabel}
                style={[styles.slot, { width: barWidth }]}
              >
                {totals[index] > 0 ? (
                  [...day.segments]
                    .filter((segment) => segment.value > 0)
                    .reverse()
                    .map((segment) => (
                      <View
                        key={segment.key}
                        style={{
                          height: Math.max(
                            (segment.value / max) * height - 2,
                            corner,
                          ),
                          borderRadius: corner,
                          borderCurve: "continuous",
                          backgroundColor: segment.color,
                        }}
                      />
                    ))
                ) : (
                  <View style={[styles.empty, { backgroundColor: grid }]} />
                )}
              </View>
            ))}
          </View>
        </View>
        <View style={styles.labels}>
          {data.map((day) => (
            <ThemedText
              key={day.key}
              variant="caption1"
              tone={day.highlight ? "primary" : "muted"}
              style={[
                styles.label,
                { width: barWidth },
                day.highlight && styles.strong,
              ]}
            >
              {day.label}
            </ThemedText>
          ))}
        </View>
      </View>
      <View style={[styles.axis, { height }]}>
        {ticks.map((tick) => (
          <ThemedText
            key={tick}
            variant="caption2"
            tone="muted"
            style={[styles.tick, { bottom: (tick / max) * height - 7 }]}
          >
            {tick === 0 ? "0" : `${tick} ${unit}`}
          </ThemedText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    gap: spacing[2],
  },
  plot: {
    flex: 1,
    gap: spacing[1.5],
  },
  line: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  bars: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
  },
  slot: {
    justifyContent: "flex-end",
    gap: 2,
  },
  empty: {
    height: 4,
    borderRadius: 2,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  label: {
    textAlign: "center",
  },
  strong: {
    fontWeight: "600",
  },
  axis: {
    width: 28,
  },
  tick: {
    position: "absolute",
    left: 0,
    fontVariant: ["tabular-nums"],
  },
});
