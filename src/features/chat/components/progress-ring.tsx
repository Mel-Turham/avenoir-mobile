import Svg, { Circle } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

export function ProgressRing({
  value,
  size = 24,
  stroke = 2.5,
}: {
  value: number;
  size?: number;
  stroke?: number;
}) {
  const { colors } = useTheme();
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  return (
    <Svg
      width={size}
      height={size}
      accessibilityLabel={`${Math.round(value * 100)} %`}
      style={{ transform: [{ rotate: "-90deg" }] }}
    >
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={withAlpha(colors.primary, 0.18)}
        strokeWidth={stroke}
        fill="none"
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={colors.primary}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={circumference * (1 - Math.min(1, Math.max(0, value)))}
      />
    </Svg>
  );
}
