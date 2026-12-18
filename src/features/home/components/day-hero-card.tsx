import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { formatHours } from "../helpers/day";
import { roundedFont } from "../helpers/format";
import { HomeCard } from "./home-card";

type DayHeroCardProps = {
  label: string;
  planned: number;
  capacity: number;
  remaining: number;
  done: number;
  total: number;
};

const gaugeSize = 96;
const stroke = 9;
const sweep = 240;
const startAngle = 150;

function polar(center: number, r: number, degrees: number) {
  const rad = (degrees * Math.PI) / 180;
  return { x: center + r * Math.cos(rad), y: center + r * Math.sin(rad) };
}

function ArcGauge({
  value,
  color,
  track,
}: {
  value: number;
  color: string;
  track: string;
}) {
  const center = gaugeSize / 2;
  const r = center - stroke / 2;
  const from = polar(center, r, startAngle);
  const to = polar(center, r, startAngle + sweep);
  const path = `M ${from.x} ${from.y} A ${r} ${r} 0 1 1 ${to.x} ${to.y}`;
  const length = (r * sweep * Math.PI) / 180;

  return (
    <Svg width={gaugeSize} height={gaugeSize}>
      <Path
        d={path}
        stroke={track}
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
      />
      {value > 0 ? (
        <Path
          d={path}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${length * Math.min(value, 1)} ${length}`}
          fill="none"
        />
      ) : null}
    </Svg>
  );
}

export function DayHeroCard({
  label,
  planned,
  capacity,
  remaining,
  done,
  total,
}: DayHeroCardProps) {
  const { colors, scheme } = useTheme();

  return (
    <HomeCard>
      <View
        style={styles.row}
        accessible
        accessibilityLabel={`${label}, ${formatHours(planned)} planifiées sur ${capacity} heures, ${remaining} événements restants sur ${total}`}
      >
        <View style={styles.text}>
          <ThemedText variant="subheadline" tone="primary" style={styles.label}>
            {label}
          </ThemedText>
          <ThemedText variant="title1" style={styles.value}>
            {formatHours(planned)}
          </ThemedText>
          <ThemedText variant="footnote" tone="muted">
            planifiées sur {capacity} h
          </ThemedText>
        </View>
        <View style={styles.gauge}>
          <ArcGauge
            value={total === 0 ? 0 : done / total}
            color={colors.primary}
            track={withAlpha(colors.primary, scheme === "dark" ? 0.24 : 0.14)}
          />
          <View style={styles.center}>
            <ThemedText variant="title2" style={styles.value}>
              {remaining}
            </ThemedText>
            <ThemedText variant="caption1" tone="muted">
              {remaining > 1 ? "restants" : "restant"}
            </ThemedText>
          </View>
        </View>
      </View>
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
  },
  text: {
    flex: 1,
    gap: spacing[1],
  },
  label: {
    fontWeight: "600",
  },
  value: {
    fontFamily: roundedFont,
  },
  gauge: {
    width: gaugeSize,
    height: gaugeSize,
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: spacing[1],
  },
});
