import type { ReactNode } from "react";
import { type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

export function PeriodPage({
  index,
  position,
  width,
  center,
  style,
  children,
}: {
  index: number;
  position: SharedValue<number>;
  width: number;
  center: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - position.get()) * width }],
  }));

  return (
    <Animated.View
      pointerEvents={center ? "auto" : "none"}
      accessibilityElementsHidden={!center}
      importantForAccessibility={center ? "auto" : "no-hide-descendants"}
      style={[style, !center && styles.side, slide]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  side: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
});
