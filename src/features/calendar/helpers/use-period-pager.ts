import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";
import { usePanGesture } from "react-native-gesture-handler";
import {
  cancelAnimation,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const commitDistance = 60;

function project(velocity: number, decelerationRate = 0.99) {
  "worklet";
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

export function usePeriodPager(
  index: number,
  onShift: (direction: 1 | -1) => void,
  enabled = true,
) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const position = useSharedValue(index);
  const anchor = useSharedValue(index);
  const handler = useRef(onShift);
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    handler.current = onShift;
  });

  useEffect(() => {
    if (Math.abs(position.get() - index) > 1) position.set(index);
  }, [index, position]);

  function commit(next: 1 | -1) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDirection(next);
    handler.current(next);
  }

  function sync(next: number) {
    cancelAnimation(position);
    position.set(next);
  }

  const gesture = usePanGesture({
    enabled,
    activeOffsetX: [-24, 24],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      cancelAnimation(position);
      anchor.set(Math.round(position.get()));
    },
    onUpdate: (event) => {
      "worklet";
      position.set(anchor.get() - event.translationX / width);
    },
    onDeactivate: (event) => {
      "worklet";
      const projected = event.translationX + project(event.velocityX);
      const step: 1 | -1 | 0 =
        event.canceled || Math.abs(projected) < commitDistance
          ? 0
          : projected < 0
            ? 1
            : -1;
      const target = anchor.get() + step;
      if (reduced) {
        position.set(target);
      } else {
        position.set(
          withSpring(target, {
            duration: 420,
            dampingRatio: step === 0 ? 0.8 : 1,
            velocity: -event.velocityX / width,
          }),
        );
      }
      if (step !== 0) scheduleOnRN(commit, step);
    },
  });

  return { gesture, position, width, direction, sync };
}
