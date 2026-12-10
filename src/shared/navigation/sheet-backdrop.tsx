import { BlurView } from "expo-blur";
import { useSegments } from "expo-router";
import { StyleSheet } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";

import { useTheme } from "@/shared/hooks/use-theme";

type SheetBackdropProps = {
  stack: string;
  sheets: string[];
};

export function SheetBackdrop({ stack, sheets }: SheetBackdropProps) {
  const { scheme } = useTheme();
  const segments: string[] = useSegments();
  const index = segments.indexOf(stack);
  const route = index === -1 ? "" : segments.slice(index + 1).join("/");
  const open = sheets.includes(route);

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
  transitionDuration: "250ms",
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
} as const;
