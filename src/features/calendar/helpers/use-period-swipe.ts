import { useEffect, useMemo, useRef } from "react";
import { usePanGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";

const threshold = 60;

export function usePeriodSwipe(onShift: (direction: 1 | -1) => void) {
  const handler = useRef(onShift);

  useEffect(() => {
    handler.current = onShift;
  });

  const config = useMemo(() => {
    const shift = (direction: 1 | -1) => handler.current(direction);
    return {
      activeOffsetX: [-24, 24] as [number, number],
      failOffsetY: [-14, 14] as [number, number],
      onDeactivate: (event: {
        translationX: number;
        velocityX: number;
        canceled: boolean;
      }) => {
        "worklet";
        if (event.canceled) return;
        const distance = event.translationX + event.velocityX * 0.1;
        if (distance <= -threshold) scheduleOnRN(shift, 1);
        else if (distance >= threshold) scheduleOnRN(shift, -1);
      },
    };
  }, []);

  return usePanGesture(config);
}
