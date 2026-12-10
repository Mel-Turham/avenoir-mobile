import { useEffect, useId } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, G, LinearGradient, Path, Stop } from "react-native-svg";

type FadeArcProps = {
  color: string;
  size?: number;
  duration?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function FadeArc({
  color,
  size = 20,
  duration = 1000,
  accessibilityLabel = "Chargement",
  style,
}: FadeArcProps) {
  const baseId = useId().replace(/:/g, "");
  const leading = `${baseId}-leading`;
  const trailing = `${baseId}-trailing`;
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(rotation);
  }, [rotation, duration]);

  const spin = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size }, style]}
    >
      <Animated.View pointerEvents="none" style={[styles.spinner, spin]}>
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Defs>
            <LinearGradient
              id={leading}
              x1="50%"
              x2="50%"
              y1="5.271%"
              y2="91.793%"
            >
              <Stop offset="0%" stopColor={color} />
              <Stop offset="100%" stopColor={color} stopOpacity={0.55} />
            </LinearGradient>
            <LinearGradient
              id={trailing}
              x1="50%"
              x2="50%"
              y1="15.24%"
              y2="87.15%"
            >
              <Stop offset="0%" stopColor={color} stopOpacity={0} />
              <Stop offset="100%" stopColor={color} stopOpacity={0.55} />
            </LinearGradient>
          </Defs>
          <G fill="none" transform="translate(1.5 1.625)">
            <Path
              d="M8.749.021a1.5 1.5 0 0 1 .497 2.958A7.5 7.5 0 0 0 3 10.375a7.5 7.5 0 0 0 7.5 7.5v3c-5.799 0-10.5-4.7-10.5-10.5C0 5.23 3.726.865 8.749.021"
              fill={`url(#${leading})`}
            />
            <Path
              d="M15.392 2.673a1.5 1.5 0 0 1 2.119-.115A10.48 10.48 0 0 1 21 10.375c0 5.8-4.701 10.5-10.5 10.5v-3a7.5 7.5 0 0 0 5.007-13.084a1.5 1.5 0 0 1-.115-2.118"
              fill={`url(#${trailing})`}
            />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  spinner: {
    ...StyleSheet.absoluteFill,
    transformOrigin: "center",
  },
});
