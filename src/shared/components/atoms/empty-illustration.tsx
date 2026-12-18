import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cubicBezier,
  useReducedMotion,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";
import { mix, withAlpha } from "@/shared/utils/color";

export type EmptyIllustrationName =
  | "photos"
  | "documents"
  | "location"
  | "error"
  | "sleep"
  | "bag"
  | "chat"
  | "cards"
  | "done"
  | "inbox"
  | "search"
  | "coffee"
  | "link"
  | "envelope"
  | "calendar"
  | "bell";

type Ink = { line: string; tint: string; paper: string };

const cloud =
  "M34 64 H84 A11 11 0 0 0 84 42 A16 16 0 0 0 55 34 A13 13 0 0 0 35 46 A9 9 0 0 0 34 64 Z";

const smallCloud =
  "M0 8 H14 A4 4 0 0 0 14 0 A5.5 5.5 0 0 0 4 -1 A4.5 4.5 0 0 0 0 8 Z";

function Sparkle({ x, y, size = 4 }: { x: number; y: number; size?: number }) {
  return (
    <Path d={`M${x} ${y - size} V${y + size} M${x - size} ${y} H${x + size}`} />
  );
}

function Rays({ y }: { y: number }) {
  return (
    <Path
      d={`M60 ${y} V${y + 7} M47 ${y + 4} L51 ${y + 10} M73 ${y + 4} L69 ${y + 10}`}
    />
  );
}

const drawings: Record<EmptyIllustrationName, (ink: Ink) => ReactNode> = {
  photos: ({ tint, paper }) => (
    <>
      <Rect
        x={32}
        y={24}
        width={36}
        height={40}
        rx={3}
        fill={tint}
        transform="rotate(-9 50 44)"
      />
      <Rect x={46} y={28} width={40} height={38} rx={3} fill={paper} />
      <Rect x={51} y={33} width={30} height={22} rx={1.5} fill={tint} />
      <Path d="M51 53 L60 44 L66 49 L72 43 L81 52" />
      <Circle cx={58} cy={39} r={2.5} fill={paper} />
    </>
  ),
  documents: ({ tint, paper }) => (
    <>
      <Rect
        x={38}
        y={24}
        width={32}
        height={40}
        rx={2.5}
        fill={tint}
        transform="rotate(-7 54 44)"
      />
      <Path
        d="M50 20 H74 L82 28 V64 Q82 66 80 66 H52 Q50 66 50 64 Z"
        fill={paper}
      />
      <Path d="M74 20 V28 H82" />
      <Path d="M56 35 H72 M56 41 H76 M56 47 H76 M56 53 H70" />
    </>
  ),
  location: ({ tint, paper }) => (
    <>
      <Ellipse cx={60} cy={68} rx={15} ry={4} />
      <Path
        d="M60 65 C60 65 45 50 45 37 A15 15 0 0 1 75 37 C75 50 60 65 60 65 Z"
        fill={tint}
      />
      <Circle cx={60} cy={37} r={5.5} fill={paper} />
      <G transform="translate(26 30)">
        <Path d={smallCloud} fill={paper} />
      </G>
      <G transform="translate(76 50)">
        <Path d={smallCloud} fill={paper} />
      </G>
      <Sparkle x={84} y={22} size={3.5} />
    </>
  ),
  error: ({ paper }) => (
    <>
      <Path d={cloud} fill={paper} />
      <Path d="M51 46 L55 49 L51 52 M69 46 L65 49 L69 52" />
      <Ellipse cx={60} cy={56} rx={2} ry={2.5} />
      <Path d="M34 26 L38 30 M38 26 L34 30 M84 22 L88 26 M88 22 L84 26" />
      <Circle cx={78} cy={18} r={1.5} />
    </>
  ),
  sleep: ({ paper }) => (
    <>
      <Path d={cloud} fill={paper} />
      <Path d="M49 49 Q52 52 55 49 M65 49 Q68 52 71 49" />
      <Path d="M58 56 H62" />
      <Path d="M22 24 H29 L22 31 H29 M32 32 H37 L32 37 H37" />
    </>
  ),
  bag: ({ tint, paper }) => (
    <>
      <Path d="M34 72 H86" strokeDasharray="10 4" />
      <Path d="M44 36 H76 L78 70 H42 Z" fill={paper} />
      <Path d="M44 36 H76 L76 41 H44 Z" fill={tint} />
      <Path d="M52 47 Q60 57 68 47" />
      <Circle cx={52} cy={46} r={1.5} />
      <Circle cx={68} cy={46} r={1.5} />
      <Rays y={18} />
    </>
  ),
  chat: ({ tint, paper }) => (
    <>
      <Path
        d="M60 26 C76 26 86 34 86 44 C86 54 76 61 63 61 L67 70 L55 61 C43 59 34 52 34 44 C34 34 44 26 60 26 Z"
        fill={paper}
      />
      <Circle cx={50} cy={44} r={3} fill={tint} />
      <Circle cx={60} cy={44} r={3} fill={tint} />
      <Circle cx={70} cy={44} r={3} fill={tint} />
    </>
  ),
  cards: ({ tint, paper }) => (
    <>
      <Rect
        x={36}
        y={28}
        width={40}
        height={26}
        rx={3}
        fill={tint}
        transform="rotate(-10 56 41)"
      />
      <Rect x={46} y={36} width={42} height={28} rx={3} fill={paper} />
      <Path d="M46 43 H88 M46 48 H88" />
      <Path d="M52 57 H64" />
    </>
  ),
  done: ({ paper }) => (
    <>
      <Circle cx={60} cy={45} r={20} fill={paper} />
      <Path d="M51 45 L57 51 L70 38" />
      <Sparkle x={86} y={24} />
      <Sparkle x={36} y={70} size={3} />
    </>
  ),
  inbox: ({ tint, paper }) => (
    <>
      <Path
        d="M40 50 L46 38 H74 L80 50 V66 Q80 68 78 68 H42 Q40 68 40 66 Z"
        fill={paper}
      />
      <Path
        d="M40 50 H51 Q53 50 53 52 Q54 57 58 57 H62 Q66 57 67 52 Q67 50 69 50 H80 V66 Q80 68 78 68 H42 Q40 68 40 66 Z"
        fill={tint}
      />
      <Rays y={20} />
    </>
  ),
  search: ({ tint, paper }) => (
    <>
      <Path d="M22 40 H33 M26 48 H36 M84 30 H92" />
      <Path d="M67 53 L79 65" strokeWidth={4.5} />
      <Circle cx={56} cy={42} r={15} fill={paper} />
      <Circle cx={56} cy={42} r={10} fill={tint} stroke="none" />
      <Path d="M49 38 A8 8 0 0 1 54 34" />
    </>
  ),
  coffee: ({ tint, paper }) => (
    <>
      <Path d="M32 70 H84 M88 70 H92" />
      <Path d="M46 46 H42 Q38 46 38 52 Q38 58 42 58 H46" />
      <Path d="M46 40 H72 V64 Q72 68 68 68 H50 Q46 68 46 64 Z" fill={paper} />
      <Path d="M46 40 H72 V45 H46 Z" fill={tint} />
      <Path d="M55 24 Q52 28 55 31 Q58 34 55 37 M63 22 Q60 26 63 29 Q66 32 63 35" />
    </>
  ),
  envelope: ({ tint, paper }) => (
    <>
      <Rect x={48} y={24} width={28} height={26} rx={2} fill={paper} />
      <Path d="M54 32 H70 M54 38 H66" />
      <Path
        d="M40 40 L60 54 L80 40 V64 Q80 66 78 66 H42 Q40 66 40 64 Z"
        fill={tint}
      />
      <Path d="M40 64 L54 51 M80 64 L66 51" />
      <Path d="M40 40 L48 34 M80 40 L76 37" />
      <Sparkle x={88} y={24} size={3.5} />
    </>
  ),
  calendar: ({ tint, paper }) => (
    <>
      <Rect x={40} y={30} width={40} height={36} rx={4} fill={paper} />
      <Path d="M40 40 V34 Q40 30 44 30 H76 Q80 30 80 34 V40 Z" fill={tint} />
      <Path d="M50 25 V34 M70 25 V34" />
      <Circle cx={50} cy={49} r={1.6} fill={tint} />
      <Circle cx={60} cy={49} r={1.6} fill={tint} />
      <Circle cx={70} cy={49} r={1.6} fill={tint} />
      <Circle cx={50} cy={58} r={1.6} fill={tint} />
      <Circle cx={60} cy={58} r={1.6} fill={tint} />
      <Sparkle x={88} y={24} size={3.5} />
    </>
  ),
  bell: ({ tint, paper }) => (
    <>
      <Path d="M46 58 V44 A14 14 0 0 1 74 44 V58 L78 63 H42 Z" fill={paper} />
      <Path d="M50 46 A10 10 0 0 1 60 36" />
      <Path d="M54 63 A6 6 0 0 0 66 63" fill={tint} />
      <Path d="M60 30 V27" />
      <Circle cx={77} cy={36} r={5} fill={tint} />
      <Sparkle x={36} y={34} size={3.5} />
    </>
  ),
  link: ({ tint, paper }) => (
    <>
      <G transform="rotate(-35 60 45)">
        <Rect x={26} y={36} width={40} height={18} rx={9} fill={paper} />
        <Rect x={54} y={36} width={40} height={18} rx={9} fill={tint} />
        <Path d="M54 45 H66" />
      </G>
      <Sparkle x={34} y={24} size={3.5} />
    </>
  ),
};

type EmptyIllustrationProps = {
  name: EmptyIllustrationName;
  width?: number;
};

export function EmptyIllustration({
  name,
  width = 140,
}: EmptyIllustrationProps) {
  const { colors, scheme } = useTheme();
  const dark = scheme === "dark";
  const ink: Ink = {
    line: mix(colors.mutedForeground, colors.card, dark ? 0.8 : 0.7),
    tint: mix(colors.mutedForeground, colors.card, dark ? 0.26 : 0.16),
    paper: colors.card,
  };
  const bar = withAlpha(colors.mutedForeground, dark ? 0.14 : 0.09);
  const reduced = useReducedMotion();

  const height = (width * 90) / 120;
  const box = { width, height };

  return (
    <View
      style={box}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg {...box} viewBox="0 0 120 90" style={StyleSheet.absoluteFill}>
        <G fill={bar}>
          <Rect x={6} y={36} width={38} height={6} rx={3} />
          <Rect x={14} y={57} width={24} height={6} rx={3} />
          <Rect x={78} y={50} width={36} height={6} rx={3} />
          <Rect x={84} y={34} width={20} height={6} rx={3} />
          <Circle cx={46} cy={60} r={3} />
          <Circle cx={110} cy={37} r={3} />
        </G>
      </Svg>
      <Animated.View key={name} style={[box, !reduced && appear]}>
        <Animated.View style={[box, !reduced && float]}>
          <Svg {...box} viewBox="0 0 120 90">
            <G
              stroke={ink.line}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              {drawings[name](ink)}
            </G>
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const appear = {
  animationName: {
    from: { opacity: 0, transform: [{ scale: 0.94 }] },
    to: { opacity: 1, transform: [{ scale: 1 }] },
  },
  animationDuration: "420ms",
  animationTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
  animationFillMode: "both",
} as const;

const float = {
  animationName: {
    from: { transform: [{ translateY: 0 }] },
    to: { transform: [{ translateY: -3 }] },
  },
  animationDuration: "2600ms",
  animationDelay: "420ms",
  animationTimingFunction: cubicBezier(0.37, 0, 0.63, 1),
  animationIterationCount: "infinite",
  animationDirection: "alternate",
} as const;
