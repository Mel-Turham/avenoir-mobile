import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import type { SystemColor } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { loadColor } from "../helpers/member-stats";

export function LoadRing({
  value,
  size = 44,
  stroke = 4,
  label = "Charge",
  tone,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  tone?: SystemColor;
}) {
  const { colors } = useTheme();
  const tint =
    value > 0 ? colors.system[tone ?? loadColor(value)] : colors.border;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityLabel={`${label} ${Math.round(value * 100)} %`}
    >
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={withAlpha(colors.foreground, 0.08)}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={tint}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference * value} ${circumference}`}
          fill="none"
        />
      </Svg>
      <View style={styles.center}>
        <ThemedText
          style={[
            styles.value,
            { fontSize: size * 0.23, lineHeight: size * 0.3 },
          ]}
        >
          {Math.round(value * 100)}
          <ThemedText
            tone="muted"
            style={[styles.unit, { fontSize: size * 0.16 }]}
          >
            %
          </ThemedText>
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  svg: {
    transform: [{ rotate: "-90deg" }],
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontWeight: "500",
  },
});
