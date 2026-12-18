import * as Haptics from "expo-haptics";
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  Keyframe,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { dragDelay } from "@/features/tasks";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import type { DragAutoScroll } from "../helpers/use-drag-auto-scroll";

const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

const previewIn = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: 4 }, { scale: 0.94 }] },
  100: {
    opacity: 1,
    transform: [{ translateY: 0 }, { scale: 1 }],
    easing: easeOut,
  },
}).duration(180);

const previewOut = new Keyframe({
  0: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
  100: {
    opacity: 0,
    transform: [{ translateY: 4 }, { scale: 0.96 }],
    easing: easeOut,
  },
}).duration(140);

type DraggableSlotProps = {
  enabled: boolean;
  step: number;
  top: number;
  style: StyleProp<ViewStyle>;
  onDragChange: (dragging: boolean) => void;
  onDrop: (steps: number) => void;
  autoScroll?: DragAutoScroll;
  preview?: (steps: number) => string;
  children: ReactNode;
};

export function DraggableSlot({
  enabled,
  step,
  top,
  style,
  onDragChange,
  onDrop,
  autoScroll,
  preview,
  children,
}: DraggableSlotProps) {
  const { colors } = useTheme();
  const [steps, setSteps] = useState<number | null>(null);
  const offset = useSharedValue(0);
  const lifted = useSharedValue(0);
  const translation = useSharedValue(0);
  const dragging = useSharedValue(false);
  const startScroll = useSharedValue(0);
  const noScroll = useSharedValue(0);
  const scrollY = autoScroll?.scrollY ?? noScroll;
  const fingerY = autoScroll?.fingerY;
  const handlers = useRef({ onDragChange, onDrop });

  useEffect(() => {
    handlers.current = { onDragChange, onDrop };
  });

  const base = useSharedValue(top);
  const placed = useRef(top);

  useLayoutEffect(() => {
    if (placed.current === top) return;
    placed.current = top;
    scheduleOnUI((next: number) => {
      "worklet";
      base.set(next);
      offset.set(0);
    }, top);
  }, [top, base, offset]);

  function start() {
    setSteps(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    handlers.current.onDragChange(true);
    autoScroll?.setActive(true);
  }

  function tick(next: number) {
    setSteps(next);
    Haptics.selectionAsync();
  }

  function end(dropped: number) {
    setSteps(null);
    autoScroll?.setActive(false);
    handlers.current.onDragChange(false);
    if (dropped === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handlers.current.onDrop(dropped);
  }

  const gesture = usePanGesture({
    enabled,
    activateAfterLongPress: dragDelay,
    shouldCancelWhenOutside: false,
    onActivate: (event) => {
      "worklet";
      translation.set(0);
      startScroll.set(scrollY.get());
      fingerY?.set(event.absoluteY);
      dragging.set(true);
      lifted.set(withTiming(1, { duration: 150 }));
      scheduleOnRN(start);
    },
    onUpdate: (event) => {
      "worklet";
      translation.set(event.translationY);
      fingerY?.set(event.absoluteY);
    },
    onDeactivate: (event) => {
      "worklet";
      dragging.set(false);
      lifted.set(withTiming(0, { duration: 150 }));
      const steps = event.canceled ? 0 : Math.round(offset.get() / step);
      if (steps === 0) {
        offset.set(withSpring(0, { duration: 300, dampingRatio: 1 }));
      }
      scheduleOnRN(end, steps);
    },
  });

  useAnimatedReaction(
    () =>
      dragging.get()
        ? Math.round(
            (translation.get() + scrollY.get() - startScroll.get()) / step,
          ) * step
        : null,
    (next, previous) => {
      if (next === null || next === offset.get()) return;
      offset.set(next);
      if (previous !== null && previous !== undefined) {
        scheduleOnRN(tick, Math.round(next / step));
      }
    },
  );

  const animated = useAnimatedStyle(() => ({
    top: base.get(),
    zIndex: lifted.get() > 0 ? 10 : 0,
    opacity: 1 - lifted.get() * 0.12,
    transform: [
      { translateY: offset.get() },
      { scale: 1 + lifted.get() * 0.03 },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[style, animated]}>
        {children}
        {preview && steps !== null ? (
          <Animated.View
            pointerEvents="none"
            entering={previewIn}
            exiting={previewOut}
            style={[styles.preview, { backgroundColor: colors.foreground }]}
          >
            <ThemedText
              variant="caption2"
              style={[styles.previewText, { color: colors.background }]}
            >
              {preview(steps)}
            </ThemedText>
          </Animated.View>
        ) : null}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  preview: {
    position: "absolute",
    top: -22,
    right: spacing[1],
    paddingHorizontal: spacing[1.5],
    paddingVertical: 2,
    borderRadius: radius.sm,
    borderCurve: "continuous",
  },
  previewText: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
});
