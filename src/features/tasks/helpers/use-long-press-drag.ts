import { useEffect, useMemo, useRef } from "react";
import { usePanGesture } from "react-native-gesture-handler";
import type { SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export const dragDelay = 250;

type LongPressDragOptions = {
  fingerX: SharedValue<number>;
  fingerY: SharedValue<number>;
  onStart: (offsetX: number, offsetY: number) => void;
  onEnd: () => void;
};

export function useLongPressDrag({
  fingerX,
  fingerY,
  onStart,
  onEnd,
}: LongPressDragOptions) {
  const handlers = useRef({ onStart, onEnd });

  useEffect(() => {
    handlers.current = { onStart, onEnd };
  });

  const config = useMemo(() => {
    const start = (x: number, y: number) => handlers.current.onStart(x, y);
    const end = () => handlers.current.onEnd();

    return {
      activateAfterLongPress: dragDelay,
      shouldCancelWhenOutside: false,
      onActivate: (event: {
        absoluteX: number;
        absoluteY: number;
        x: number;
        y: number;
      }) => {
        "worklet";
        fingerX.value = event.absoluteX;
        fingerY.value = event.absoluteY;
        scheduleOnRN(start, event.x, event.y);
      },
      onUpdate: (event: { absoluteX: number; absoluteY: number }) => {
        "worklet";
        fingerX.value = event.absoluteX;
        fingerY.value = event.absoluteY;
      },
      onDeactivate: () => {
        "worklet";
        scheduleOnRN(end);
      },
    };
  }, [fingerX, fingerY]);

  return usePanGesture(config);
}
