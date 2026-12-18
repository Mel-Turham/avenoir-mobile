import { BlurView } from "expo-blur";
import { useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";

import { useTheme } from "@/shared/hooks/use-theme";

export function useSheetRouteOpen(stack: string, sheets: string[]) {
  const segments: string[] = useSegments();
  const index = segments.indexOf(stack);
  const route = index === -1 ? "" : segments.slice(index + 1).join("/");
  return sheets.includes(route);
}

const listeners = new Map<string, (open: boolean | null) => void>();

export function announceSheet(stack: string, open: boolean | null) {
  listeners.get(stack)?.(open);
}

export function SheetBackdrop({
  stack,
  sheets,
}: {
  stack: string;
  sheets: string[];
}) {
  const { scheme } = useTheme();
  const routeOpen = useSheetRouteOpen(stack, sheets);
  const [settled, setSettled] = useState(routeOpen);
  const [transition, setTransition] = useState<boolean | null>(null);
  if (settled !== routeOpen) {
    setSettled(routeOpen);
    setTransition(null);
  }
  const open = transition ?? routeOpen;

  useEffect(() => {
    listeners.set(stack, setTransition);
    return () => {
      listeners.delete(stack);
    };
  }, [stack]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.backdrop, fade, { opacity: open ? 1 : 0 }]}
    >
      <BlurView
        intensity={scheme === "dark" ? 30 : 20}
        tint={scheme === "dark" ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});

const fade = {
  transitionProperty: "opacity",
  transitionDuration: "200ms",
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
} as const;
