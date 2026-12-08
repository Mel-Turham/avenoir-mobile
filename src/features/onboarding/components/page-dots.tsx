import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

function Dot({
  index,
  progress,
  color,
}: {
  index: number;
  progress: SharedValue<number>;
  color: string;
}) {
  const style = useAnimatedStyle(() => {
    const distance = Math.abs(progress.value - index);
    return {
      width: interpolate(distance, [0, 1], [20, 6], Extrapolation.CLAMP),
      opacity: interpolate(distance, [0, 1], [1, 0.2], Extrapolation.CLAMP),
    };
  });

  return (
    <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />
  );
}

export function PageDots({
  keys,
  progress,
}: {
  keys: string[];
  progress: SharedValue<number>;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={styles.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {keys.map((key, index) => (
        <Dot
          key={key}
          index={index}
          progress={progress}
          color={colors.foreground}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing[1.5],
  },
  dot: {
    height: 6,
    borderRadius: radius.full,
  },
});
