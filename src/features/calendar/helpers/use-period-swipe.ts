import * as Haptics from "expo-haptics";
import { useEffect, useRef } from "react";
import { useWindowDimensions } from "react-native";
import { usePanGesture } from "react-native-gesture-handler";
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const commitDistance = 60;
const enterOffset = 0.35;
const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

function project(velocity: number, decelerationRate = 0.99) {
  "worklet";
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

export function usePeriodSwipe(
  onShift: (direction: 1 | -1) => void,
  token: string,
) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const handler = useRef(onShift);
  const pending = useRef<1 | -1 | null>(null);

  useEffect(() => {
    handler.current = onShift;
  });

  useEffect(() => {
    const direction = pending.current;
    if (direction === null || !token) return;
    pending.current = null;
    translateX.set(reduced ? 0 : direction * width * enterOffset);
    translateX.set(withSpring(0, { duration: 400, dampingRatio: 1 }));
    opacity.set(withTiming(1, { duration: 200, easing: easeOut }));
  }, [token, reduced, width, translateX, opacity]);

  function commit(direction: 1 | -1) {
    pending.current = direction;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handler.current(direction);
  }

  const gesture = usePanGesture({
    activeOffsetX: [-24, 24],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      if (reduced) return;
      translateX.set(event.translationX);
      opacity.set(1 - Math.min(Math.abs(event.translationX) / width, 1) * 0.4);
    },
    onDeactivate: (event) => {
      "worklet";
      const projected = event.translationX + project(event.velocityX);
      const direction: 1 | -1 | 0 =
        event.canceled || Math.abs(projected) < commitDistance
          ? 0
          : projected < 0
            ? 1
            : -1;

      if (direction === 0) {
        translateX.set(
          withSpring(0, {
            duration: 400,
            dampingRatio: 0.8,
            velocity: event.velocityX,
          }),
        );
        opacity.set(withTiming(1, { duration: 150, easing: easeOut }));
        return;
      }

      opacity.set(withTiming(0, { duration: 150, easing: easeOut }));
      translateX.set(
        withSpring(
          reduced ? 0 : -direction * width * enterOffset,
          {
            duration: 250,
            dampingRatio: 1,
            overshootClamping: true,
            velocity: event.velocityX,
          },
          (finished) => {
            if (finished) scheduleOnRN(commit, direction);
          },
        ),
      );
    },
  });

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: translateX.get() }],
  }));

  return { gesture, style };
}
