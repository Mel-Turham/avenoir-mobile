import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import type { LiveLevel } from "../hooks/use-voice-recorder";

const maxHeight = 24;

function LevelBar({ level, color }: { level: number; color: string }) {
  const height = useSharedValue(3);

  useEffect(() => {
    height.value = withTiming(3 + level * (maxHeight - 3), {
      duration: 140,
      easing: Easing.out(Easing.quad),
    });
  }, [level, height]);

  const style = useAnimatedStyle(() => ({ height: height.value }));

  return (
    <Animated.View
      layout={LinearTransition.duration(80).easing(Easing.linear)}
      style={[styles.bar, { backgroundColor: color }, style]}
    />
  );
}

export function RecordingLevels({
  levels,
  color,
}: {
  levels: LiveLevel[];
  color: string;
}) {
  return (
    <View style={styles.levels}>
      {levels.map((item) => (
        <LevelBar key={item.id} level={item.level} color={color} />
      ))}
    </View>
  );
}

export function RecordingDot({ color }: { color: string }) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.35, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />
  );
}

const styles = StyleSheet.create({
  levels: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 2,
    height: maxHeight,
    overflow: "hidden",
  },
  bar: {
    width: 3,
    borderRadius: 1.5,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
