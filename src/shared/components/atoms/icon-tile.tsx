import { SymbolView } from "expo-symbols";
import { Platform, StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { gloss } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { GlossRim } from "./gloss-rim";

type IconTileProps = {
  icon: Glyph;
  color?: string;
  size?: number;
};

export const iconTiled = Platform.OS === "ios";

export function iconTileWidth(size = 30) {
  return iconTiled ? size : 20;
}

export function IconTile({ icon, color, size = 30 }: IconTileProps) {
  const { colors, scheme } = useTheme();
  const tint = color ?? colors.system.gray;

  if (!iconTiled) {
    return <SymbolView name={icon} size={size * 0.64} tintColor={tint} />;
  }

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.24),
          backgroundColor: tint,
        },
        gloss(scheme),
      ]}
    >
      <SymbolView
        name={icon}
        size={size * 0.56}
        tintColor={colors.primaryForeground}
      />
      <GlossRim radius={Math.round(size * 0.24)} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: "center",
    justifyContent: "center",
    borderCurve: "continuous",
  },
});
