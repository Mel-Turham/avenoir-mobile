import { useId, useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";
import { rim } from "@/shared/theme";

const stroke = 1;

export function GlossRim({
  radius,
  color,
  intensity = 1,
}: {
  radius: number;
  color?: string;
  intensity?: number;
}) {
  const { scheme } = useTheme();
  const id = useId();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const tone = rim[scheme];
  const shine = color ?? tone.color;

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
    >
      {size.width > 0 ? (
        <Svg width={size.width} height={size.height}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <Stop
                offset="0"
                stopColor={shine}
                stopOpacity={tone.lead * intensity}
              />
              <Stop offset="0.3" stopColor={shine} stopOpacity={0} />
              <Stop offset="0.7" stopColor={shine} stopOpacity={0} />
              <Stop
                offset="1"
                stopColor={shine}
                stopOpacity={tone.tail * intensity}
              />
            </LinearGradient>
          </Defs>
          <Rect
            x={stroke / 2}
            y={stroke / 2}
            width={size.width - stroke}
            height={size.height - stroke}
            rx={Math.max(0, radius - stroke / 2)}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={stroke}
          />
        </Svg>
      ) : null}
    </View>
  );
}
