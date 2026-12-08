import { BlurView } from "expo-blur";
import { StyleSheet } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
} from "react-native-reanimated";

type TransitionBlurProps = {
  index: number;
  progress: SharedValue<number>;
};

export function TransitionBlur({ index, progress }: TransitionBlurProps) {
  const reducedMotion = useReducedMotion();

  const style = useAnimatedStyle(() => ({
    opacity: reducedMotion
      ? 0
      : interpolate(
          Math.abs(progress.value - index),
          [0, 0.1, 0.8],
          [0, 0.4, 1],
          Extrapolation.CLAMP,
        ),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, style]}
    >
      <BlurView
        intensity={30}
        blurMethod="dimezisBlurViewSdk31Plus"
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}
