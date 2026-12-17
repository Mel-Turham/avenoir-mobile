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
}: {
  index: number;
  progress: SharedValue<number>;
}) {
  const { colors } = useTheme();

  const sizeStyle = useAnimatedStyle(() => {
    const distance = Math.abs(progress.value - index);
    return {
      width: interpolate(distance, [0, 1], [20, 6], Extrapolation.CLAMP),
    };
  });

  const activeStyle = useAnimatedStyle(() => {
    const distance = Math.abs(progress.value - index);
    return {
      opacity: interpolate(distance, [0, 1], [1, 0], Extrapolation.CLAMP),
    };
  });

  return (
    <Animated.View
      style={[styles.dot, { backgroundColor: colors.placeholder }, sizeStyle]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.dot,
          { backgroundColor: colors.primary },
          activeStyle,
        ]}
      />
    </Animated.View>
  );
}

export function PageDots({
  keys,
  progress,
}: {
  keys: string[];
  progress: SharedValue<number>;
}) {
  return (
    <View
      style={styles.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {keys.map((key, index) => (
        <Dot key={key} index={index} progress={progress} />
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
