import * as Haptics from "expo-haptics";
import { useId, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Defs, G, Line, Pattern, Rect } from "react-native-svg";
import { Skeleton } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

export type HatchedBar = {
  key: string;
  label: string;
  value: number;
  current?: boolean;
};

type HatchedBarChartProps = {
  bars: HatchedBar[];
  step: number;
  formatTick: (value: number) => string;
  formatValue: (value: number) => string;
  plotHeight?: number;
};

const defaultPlotHeight = 150;
const axisWidth = 32;
const ticks = 4;

function niceMax(value: number, step: number) {
  return Math.max(step, Math.ceil(value / step) * step);
}

function HatchPattern({ id, color }: { id: string; color: string }) {
  return (
    <Pattern
      id={id}
      patternUnits="userSpaceOnUse"
      width={6}
      height={6}
      patternTransform="rotate(45)"
    >
      <Rect x={0} y={0} width={2} height={6} fill={color} />
    </Pattern>
  );
}

export function HatchedBarChart({
  bars,
  step,
  formatTick,
  formatValue,
  plotHeight = defaultPlotHeight,
}: HatchedBarChartProps) {
  const { colors } = useTheme();
  const id = useId().replace(/:/g, "");
  const initial = Math.max(
    0,
    bars.findIndex((bar) => bar.current),
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selectedIndex = Math.max(
    0,
    selectedKey === null
      ? initial
      : bars.findIndex((bar) => bar.key === selectedKey),
  );
  const [plotWidth, setPlotWidth] = useState(0);

  const max = niceMax(Math.max(...bars.map((bar) => bar.value)), step);
  const tickValues = Array.from(
    { length: ticks + 1 },
    (_, index) => (max / ticks) * index,
  );
  const column = plotWidth / bars.length;
  const barWidth = Math.min(30, column * 0.62);
  const selected = bars[selectedIndex];
  const selectedHeight = (selected.value / max) * plotHeight;

  return (
    <View style={styles.chart}>
      <View style={[styles.axis, { height: plotHeight }]}>
        {tickValues.map((tick) => (
          <ThemedText
            key={tick}
            variant="caption2"
            tone="muted"
            style={[styles.tick, { bottom: (tick / max) * plotHeight - 7 }]}
          >
            {formatTick(tick)}
          </ThemedText>
        ))}
      </View>
      <View
        style={styles.plot}
        onLayout={(event) => setPlotWidth(event.nativeEvent.layout.width)}
      >
        <View style={{ height: plotHeight }}>
          {plotWidth > 0 ? (
            <Svg width={plotWidth} height={plotHeight}>
              <Defs>
                <HatchPattern
                  id={`${id}-track`}
                  color={withAlpha(colors.primary, 0.12)}
                />
                <HatchPattern
                  id={`${id}-bar`}
                  color={withAlpha(colors.primaryForeground, 0.22)}
                />
              </Defs>
              {tickValues.map((tick) => {
                const y = plotHeight - (tick / max) * plotHeight;
                const edge = Math.min(
                  Math.max(y, StyleSheet.hairlineWidth),
                  plotHeight - StyleSheet.hairlineWidth,
                );
                return (
                  <Line
                    key={tick}
                    x1={0}
                    x2={plotWidth}
                    y1={edge}
                    y2={edge}
                    stroke={withAlpha(
                      colors.foreground,
                      tick === 0 ? 0.16 : 0.08,
                    )}
                    strokeWidth={StyleSheet.hairlineWidth}
                    strokeDasharray={tick === 0 ? undefined : "3 3"}
                  />
                );
              })}
              {bars.map((bar, index) => {
                const x = column * index + (column - barWidth) / 2;
                const height = Math.max(
                  barWidth,
                  (bar.value / max) * plotHeight,
                );
                const active = index === selectedIndex;
                const y = plotHeight - height;
                return (
                  <G key={bar.key}>
                    <Rect
                      x={x}
                      y={0}
                      width={barWidth}
                      height={plotHeight}
                      rx={barWidth / 2}
                      fill={withAlpha(colors.primary, 0.05)}
                    />
                    <Rect
                      x={x}
                      y={0}
                      width={barWidth}
                      height={plotHeight}
                      rx={barWidth / 2}
                      fill={`url(#${id}-track)`}
                    />
                    {bar.value > 0 ? (
                      <>
                        <Rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={height}
                          rx={barWidth / 2}
                          fill={
                            active
                              ? colors.primary
                              : withAlpha(colors.primary, 0.55)
                          }
                        />
                        <Rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={height}
                          rx={barWidth / 2}
                          fill={`url(#${id}-bar)`}
                        />
                      </>
                    ) : null}
                  </G>
                );
              })}
            </Svg>
          ) : (
            <View style={{ height: plotHeight }} />
          )}
          {plotWidth > 0 ? (
            <View
              pointerEvents="none"
              style={[
                styles.tooltip,
                {
                  backgroundColor: colors.foreground,
                  left: column * selectedIndex + column / 2 - 30,
                  bottom: Math.min(selectedHeight, plotHeight) + spacing[1],
                },
              ]}
            >
              <ThemedText
                variant="caption2"
                style={[styles.tooltipText, { color: colors.background }]}
              >
                {formatValue(selected.value)}
              </ThemedText>
            </View>
          ) : null}
          <View style={StyleSheet.absoluteFill}>
            <View style={[styles.hits, { height: plotHeight }]}>
              {bars.map((bar, index) => (
                <Pressable
                  key={bar.key}
                  accessibilityRole="button"
                  accessibilityLabel={`${bar.label} : ${formatValue(bar.value)}`}
                  accessibilityState={{ selected: index === selectedIndex }}
                  style={styles.hit}
                  onPress={() => {
                    if (index !== selectedIndex) {
                      Haptics.selectionAsync();
                      setSelectedKey(bar.key);
                    }
                  }}
                />
              ))}
            </View>
          </View>
        </View>
        <View style={styles.labels}>
          {bars.map((bar, index) => (
            <ThemedText
              key={bar.key}
              variant="caption1"
              tone={index === selectedIndex ? "default" : "muted"}
              style={[
                styles.barLabel,
                index === selectedIndex && styles.barLabelActive,
              ]}
            >
              {bar.label}
            </ThemedText>
          ))}
        </View>
      </View>
    </View>
  );
}

const skeletonBars = [
  { key: "s1", value: 0.55 },
  { key: "s2", value: 0.8 },
  { key: "s3", value: 0.4 },
  { key: "s4", value: 0.95 },
  { key: "s5", value: 0.65 },
  { key: "s6", value: 0.2 },
  { key: "s7", value: 0.3 },
];
const skeletonTicks = ["t0", "t1", "t2", "t3"];

export function HatchedBarChartSkeleton({
  plotHeight = defaultPlotHeight,
}: {
  plotHeight?: number;
}) {
  return (
    <View style={styles.chart}>
      <View style={[styles.axis, styles.skeletonAxis, { height: plotHeight }]}>
        {skeletonTicks.map((key) => (
          <Skeleton key={key} width={24} height={9} />
        ))}
      </View>
      <View style={styles.plot}>
        <View style={[styles.skeletonBars, { height: plotHeight }]}>
          {skeletonBars.map((bar) => (
            <View key={bar.key} style={styles.skeletonSlot}>
              <Skeleton
                width="62%"
                height={plotHeight * bar.value}
                radius={radius.sm}
              />
            </View>
          ))}
        </View>
        <View style={styles.labels}>
          {skeletonBars.map((bar) => (
            <View key={bar.key} style={styles.skeletonSlot}>
              <Skeleton width={18} height={9} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonAxis: {
    justifyContent: "space-between",
  },
  skeletonBars: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  skeletonSlot: {
    flex: 1,
    alignItems: "center",
  },
  chart: {
    flexDirection: "row",
    gap: spacing[1],
  },
  axis: {
    width: axisWidth,
  },
  tick: {
    position: "absolute",
    left: 0,
    fontVariant: ["tabular-nums"],
  },
  plot: {
    flex: 1,
    gap: spacing[2],
  },
  tooltip: {
    position: "absolute",
    width: 60,
    alignItems: "center",
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  tooltipText: {
    fontWeight: "600",
  },
  hits: {
    flexDirection: "row",
  },
  hit: {
    flex: 1,
  },
  labels: {
    flexDirection: "row",
  },
  barLabel: {
    flex: 1,
    textAlign: "center",
  },
  barLabelActive: {
    fontWeight: "600",
  },
});
