import { StyleSheet } from "react-native";
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";

const tile = 132;

export function ChatBackdrop() {
  const { scheme } = useTheme();
  const dark = scheme === "dark";
  const base = dark ? "#0E0E10" : "#F4F1EC";
  const ink = dark ? "rgba(255,255,255,0.055)" : "rgba(60,48,30,0.075)";

  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern
          id="chat-doodle"
          width={tile}
          height={tile}
          patternUnits="userSpaceOnUse"
        >
          <G
            fill="none"
            stroke={ink}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M10 14h22a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H19l-6 5v-5h-3a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z" />
            <Path d="M14 23h14M14 28h9" />
            <Rect x={78} y={10} width={26} height={24} rx={5} />
            <Path d="M78 18h26M85 7v6M97 7v6" />
            <Path d="M86 26l3 3 6-6" />
            <Circle cx={118} cy={58} r={9} />
            <Path d="M118 53v5l3 2" />
            <Path d="M52 52l3.2 6.5 7.1 1-5.1 5 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.1-5 7.1-1z" />
            <Path d="M16 70c0-4 5-6 8-2 3-4 8-2 8 2 0 5-8 10-8 10s-8-5-8-10z" />
            <Path d="M86 74l26 10-26 10 5-10z" />
            <Path d="M91 84h21" />
            <Path d="M30 104a10 10 0 1 0 20 0v-6M40 92v18M33 116h14" />
            <Rect x={68} y={108} width={22} height={16} rx={4} />
            <Path d="M68 112l11 7 11-7" />
            <Circle cx={112} cy={118} r={2.5} />
            <Circle cx={8} cy={50} r={2} />
            <Circle cx={60} cy={20} r={2} />
            <Circle cx={60} cy={92} r={1.6} />
          </G>
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={base} />
      <Rect width="100%" height="100%" fill="url(#chat-doodle)" />
    </Svg>
  );
}
