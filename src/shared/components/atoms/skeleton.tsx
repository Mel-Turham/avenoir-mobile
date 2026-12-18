import { useEffect, useState } from "react";
import {
  type DimensionValue,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/shared/hooks/use-theme";
import {
  radius as radii,
  spacing,
  type TextVariant,
  type,
} from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

const sweepDuration = 1400;

type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({
  width = "100%",
  height = 12,
  radius = radii.sm,
  style,
}: SkeletonProps) {
  const { colors, scheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const [span, setSpan] = useState(0);
  const sweep = useSharedValue(0);
  const dark = scheme === "dark";
  const base = useSkeletonBase();
  const shine = dark ? colors.foreground : colors.card;
  const peak = dark ? 0.12 : 0.9;

  useEffect(() => {
    if (reducedMotion || span === 0) {
      cancelAnimation(sweep);
      return;
    }
    sweep.value = 0;
    sweep.value = withRepeat(
      withTiming(1, { duration: sweepDuration, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(sweep);
  }, [reducedMotion, span, sweep]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -span + sweep.value * span * 2 }],
  }));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(event) => setSpan(event.nativeEvent.layout.width)}
      style={[
        styles.block,
        { width, height, borderRadius: radius, backgroundColor: base },
        style,
      ]}
    >
      {reducedMotion || span === 0 ? null : (
        <Animated.View
          style={[
            styles.sweep,
            {
              width: span,
              experimental_backgroundImage: `linear-gradient(90deg, ${withAlpha(shine, 0)} 0%, ${withAlpha(shine, peak)} 50%, ${withAlpha(shine, 0)} 100%)`,
            },
            sweepStyle,
          ]}
        />
      )}
    </View>
  );
}

function useSkeletonBase() {
  const { colors, scheme } = useTheme();
  return withAlpha(colors.foreground, scheme === "dark" ? 0.1 : 0.07);
}

export function SkeletonRing({
  size = 44,
  stroke = 4,
}: {
  size?: number;
  stroke?: number;
}) {
  const base = useSkeletonBase();

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: stroke,
        borderColor: base,
      }}
    />
  );
}

export function SkeletonCircle({
  size = 40,
  style,
}: {
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Skeleton width={size} height={size} radius={size / 2} style={style} />
  );
}

export function SkeletonText({
  lines = 3,
  lineHeight = 12,
  lastLine = "60%",
  style,
}: {
  lines?: number;
  lineHeight?: number;
  lastLine?: DimensionValue;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.lines, style]}>
      {Array.from({ length: lines }, (_, line) => `line-${line + 1}`).map(
        (line) => (
          <Skeleton
            key={line}
            height={lineHeight}
            width={line === `line-${lines}` && lines > 1 ? lastLine : "100%"}
          />
        ),
      )}
    </View>
  );
}

export function SkeletonLine({
  variant = "body",
  width = "100%",
}: {
  variant?: TextVariant;
  width?: DimensionValue;
}) {
  const { fontSize = 17, lineHeight = 22 } = type[variant];

  return (
    <View style={[styles.line, { height: lineHeight }]}>
      <Skeleton width={width} height={Math.round(fontSize * 0.72)} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    justifyContent: "center",
  },
  block: {
    overflow: "hidden",
    borderCurve: "continuous",
  },
  sweep: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
  },
  lines: {
    gap: spacing[2],
  },
});
