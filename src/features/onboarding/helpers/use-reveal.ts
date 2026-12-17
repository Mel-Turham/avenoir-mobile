import { useEffect } from "react";
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";

import { spring } from "@/shared/theme";

export function useRevealValue(active: boolean, delay = 0) {
  const reducedMotion = useReducedMotion();
  const value = useSharedValue(0);

  useEffect(() => {
    if (!active) {
      value.value = 0;
      return;
    }
    value.value = reducedMotion
      ? 1
      : withDelay(delay, withSpring(1, spring.gentle));
  }, [active, delay, reducedMotion, value]);

  return value;
}

export function useReveal(active: boolean, delay = 0, distance = 12) {
  const value = useRevealValue(active, delay);

  return useAnimatedStyle(() => ({
    opacity: value.value,
    transform: [{ translateY: (1 - value.value) * distance }],
  }));
}
