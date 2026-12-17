import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { radius, type SystemColor } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

type FlatAvatarProps = {
  color: SystemColor;
  size?: number;
  rounded?: "full" | "square";
  icon?: Glyph;
};

const person: Glyph = { ios: "person.fill", android: "person" };

export function FlatAvatar({
  color,
  size = 32,
  rounded = "full",
  icon = person,
}: FlatAvatarProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: rounded === "full" ? size / 2 : size * 0.3,
          backgroundColor: colors.system[color],
        },
      ]}
    >
      <SymbolView
        name={icon}
        size={size * 0.5}
        tintColor={colors.primaryForeground}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    borderCurve: "continuous",
    borderRadius: radius.full,
  },
});
