import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

type ProgressSegmentsProps = {
  steps: string[];
  progress: SharedValue<number>;
};

function Segment({
  index,
  progress,
}: {
  index: number;
  progress: SharedValue<number>;
}) {
  const { colors } = useTheme();
  const fillStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scaleX: interpolate(
          progress.value,
          [index - 1, index],
          [0, 1],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View style={[styles.track, { backgroundColor: colors.placeholder }]}>
      <Animated.View
        style={[styles.fill, { backgroundColor: colors.foreground }, fillStyle]}
      />
    </View>
  );
}

export function ProgressSegments({ steps, progress }: ProgressSegmentsProps) {
  return (
    <View style={styles.row}>
      {steps.map((step, index) => (
        <Segment key={step} index={index} progress={progress} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: "row",
    gap: spacing[1.5],
  },
  track: {
    flex: 1,
    height: 2,
    borderRadius: radius.full,
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    transformOrigin: "left",
  },
});
