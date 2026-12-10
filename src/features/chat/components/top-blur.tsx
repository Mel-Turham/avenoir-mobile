import RNMaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import type { ComponentType, ReactElement, ReactNode } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";

const MaskedView = RNMaskedView as unknown as ComponentType<
  ViewProps & { maskElement: ReactElement; children: ReactNode }
>;

export function TopBlur({ height }: { height: number }) {
  const { scheme } = useTheme();

  return (
    <View pointerEvents="none" style={[styles.wrap, { height }]}>
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="top-blur-mask" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000" stopOpacity={1} />
                <Stop offset="0.55" stopColor="#000" stopOpacity={0.85} />
                <Stop offset="1" stopColor="#000" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#top-blur-mask)" />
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
});
