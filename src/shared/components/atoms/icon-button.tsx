import { SymbolView } from "expo-symbols";
import { Pressable } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight, radius, palette as themeColors } from "@/shared/theme";

import type { IconButtonProps } from "./button.types";

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  style,
  appearance,
}: IconButtonProps) {
  const theme = useTheme();
  const colors = appearance ? themeColors[appearance] : theme.colors;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[
        {
          width: controlHeight.lg,
          height: controlHeight.lg,
          borderRadius: radius.full,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.card,
        },
        style,
      ]}
    >
      <SymbolView name={icon} size={22} tintColor={colors.foreground} />
    </Pressable>
  );
}
