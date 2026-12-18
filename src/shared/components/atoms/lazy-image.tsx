import { Image, type ImageContentFit } from "expo-image";
import { useState } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";
import { mix } from "@/shared/utils/color";

export function ImagePlaceholder({ size = 40 }: { size?: number }) {
  const { colors, scheme } = useTheme();
  const dark = scheme === "dark";
  const line = mix(colors.mutedForeground, colors.background, dark ? 0.6 : 0.5);
  const tint = mix(
    colors.mutedForeground,
    colors.background,
    dark ? 0.22 : 0.14,
  );

  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect
        x={5}
        y={8}
        width={30}
        height={24}
        rx={4}
        fill={tint}
        stroke={line}
        strokeWidth={1.6}
      />
      <Path
        d="M5.8 28 L14 19.5 L20 25 L25 20 L34.2 28.5"
        fill="none"
        stroke={line}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={14} cy={15} r={2.4} fill={line} />
    </Svg>
  );
}

export function LazyImage({
  uri,
  style,
  contentFit = "cover",
  accessibilityLabel,
}: {
  uri?: string;
  style?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  accessibilityLabel?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <View style={[styles.root, style]}>
      {loaded ? null : (
        <View style={styles.placeholder}>
          <ImagePlaceholder />
        </View>
      )}
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit={contentFit}
          transition={200}
          accessibilityLabel={accessibilityLabel}
          onLoad={() => setLoaded(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: "hidden",
  },
  placeholder: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
