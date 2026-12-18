import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useTheme } from "@/shared/hooks/use-theme";
import { fileType } from "@/shared/utils/files";

export function FileBadge({
  name,
  scale = 1,
}: {
  name: string;
  scale?: number;
}) {
  const { colors } = useTheme();
  const kind = fileType(name);
  const width = 36 * scale;
  const height = 44 * scale;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox="0 0 36 44">
        <Path
          d="M5 0h20.2L36 9.7V39a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V5a5 5 0 0 1 5-5z"
          fill={colors.system[kind.color]}
        />
        <Path
          d="M25.2 0L36 9.7h-7.8a3 3 0 0 1-3-3V0z"
          fill="rgba(255,255,255,0.4)"
        />
      </Svg>
      <Text
        style={[styles.badgeLabel, { fontSize: 9 * scale, bottom: 5 * scale }]}
      >
        {kind.label.slice(0, 4)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badgeLabel: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
