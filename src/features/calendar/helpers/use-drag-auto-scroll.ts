import { useWindowDimensions } from "react-native";
import type Animated from "react-native-reanimated";
import {
  type AnimatedRef,
  type SharedValue,
  scrollTo,
  useFrameCallback,
  useScrollOffset,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const edge = 96;
const maxSpeed = 14;

export type DragAutoScroll = {
  scrollY: SharedValue<number>;
  fingerY: SharedValue<number>;
  setActive: (active: boolean) => void;
};

export function useDragAutoScroll(
  scrollRef: AnimatedRef<Animated.ScrollView>,
  bottomReserve: number,
): DragAutoScroll {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollY = useScrollOffset(scrollRef);
  const fingerY = useSharedValue(0);
  const top = insets.top + 44;
  const bottom = height - insets.bottom - bottomReserve;

  const frame = useFrameCallback(() => {
    const y = fingerY.get();
    let speed = 0;
    if (y < top + edge)
      speed = -maxSpeed * Math.min(1, (top + edge - y) / edge);
    else if (y > bottom - edge) {
      speed = maxSpeed * Math.min(1, (y - bottom + edge) / edge);
    }
    if (speed !== 0) scrollTo(scrollRef, 0, scrollY.get() + speed, false);
  }, false);

  return {
    scrollY,
    fingerY,
    setActive: (active) => frame.setActive(active),
  };
}
