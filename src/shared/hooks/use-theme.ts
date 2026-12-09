import { useColorScheme } from "react-native";

import { palette, shadowPalette, useAppearance } from "@/shared/theme";

export type ColorScheme = "light" | "dark";

export function useTheme() {
  const scheme: ColorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const { accentColor } = useAppearance();
  const base = palette[scheme];
  const colors =
    accentColor === "blue"
      ? base
      : { ...base, primary: base.system[accentColor] };

  return {
    scheme,
    colors,
    shadows: shadowPalette[scheme],
  };
}
