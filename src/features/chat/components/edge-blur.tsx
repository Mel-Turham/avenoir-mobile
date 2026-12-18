import RNMaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import type { ComponentType, ReactElement, ReactNode } from "react";
import { StyleSheet, type ViewProps, type ViewStyle } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";

const MaskedView = RNMaskedView as unknown as ComponentType<
  ViewProps & { maskElement: ReactElement; children: ReactNode }
>;

const fade = {
  transitionProperty: "opacity",
  transitionDuration: "250ms",
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
} as const;

type EdgeBlurProps = {
  edge: "top" | "bottom";
  height?: number;
  visible?: boolean;
  style?: ViewStyle;
};

export function EdgeBlur({
  edge,
  height,
  visible = true,
  style,
}: EdgeBlurProps) {
  const { scheme } = useTheme();
  const id = `${edge}-blur-mask`;
  const top = edge === "top";

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        top ? styles.top : styles.bottom,
        height === undefined ? null : { height },
        { opacity: visible ? 1 : 0 },
        fade,
        style,
      ]}
    >
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <Stop offset={0} stopColor="#000" stopOpacity={top ? 1 : 0} />
                <Stop offset={0.5} stopColor="#000" stopOpacity={0.85} />
                <Stop offset={1} stopColor="#000" stopOpacity={top ? 0 : 1} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${id})`} />
          </Svg>
        }
      >
        <BlurView
          intensity={scheme === "dark" ? 40 : 30}
          tint={
            scheme === "dark"
              ? "systemChromeMaterialDark"
              : "systemChromeMaterialLight"
          }
          style={StyleSheet.absoluteFill}
        />
      </MaskedView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
  },
  top: {
    top: 0,
  },
  bottom: {
    bottom: 0,
  },
});
