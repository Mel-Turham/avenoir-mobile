import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { radius } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { categoryIcons } from "../helpers/icons";
import type { CategoryColor, CategoryIcon } from "../types";

export function CategoryTile({
  color,
  icon,
  size = 64,
}: {
  color: CategoryColor;
  icon: CategoryIcon;
  size?: number;
}) {
  const { colors, scheme } = useTheme();
  const accent = colors.system[color];

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: size > 48 ? radius["2xl"] : radius.lg,
          backgroundColor: withAlpha(accent, scheme === "dark" ? 0.24 : 0.16),
        },
      ]}
    >
      <SymbolView
        name={categoryIcons[icon].glyph}
        size={size * 0.42}
        tintColor={accent}
      />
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
