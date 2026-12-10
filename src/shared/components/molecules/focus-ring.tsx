import { StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/shared/hooks/use-theme";
import { motion } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { fieldStyle } from "@/shared/utils/field-style";

export type FieldFocus = {
  value: SharedValue<number>;
  onFocus: () => void;
  onBlur: () => void;
};

export function useFieldFocus(): FieldFocus {
  const value = useSharedValue(0);

  return {
    value,
    onFocus: () => value.set(withTiming(1, { duration: motion.fast })),
    onBlur: () => value.set(withTiming(0, { duration: motion.fast })),
  };
}

export function FocusRing({
  focus,
  radius,
}: {
  focus: FieldFocus;
  radius: number;
}) {
  const { colors, scheme } = useTheme();
  const active = fieldStyle(colors, scheme, true);
  const halo = withAlpha(colors.primary, scheme === "dark" ? 0.18 : 0.165);
  const style = useAnimatedStyle(() => ({ opacity: focus.value.get() }));

  return (
    <Animated.View pointerEvents="none" style={[styles.focus, style]}>
      <View
        style={[styles.halo, { borderColor: halo, borderRadius: radius + 3 }]}
      />
      <View
        style={[
          styles.ring,
          { borderColor: active.borderColor, borderRadius: radius },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  focus: {
    position: "absolute",
    top: -4,
    right: -4,
    bottom: -4,
    left: -4,
  },
  halo: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 3,
    borderCurve: "continuous",
  },
  ring: {
    position: "absolute",
    top: 3,
    right: 3,
    bottom: 3,
    left: 3,
    borderWidth: 1,
    borderCurve: "continuous",
  },
});
