import { useColorScheme } from "react-native";

import { palette, shadowPalette } from "@/shared/theme";

export type ColorScheme = "light" | "dark";

export function useTheme() {
  const scheme: ColorScheme = useColorScheme() === "dark" ? "dark" : "light";
  return {
    scheme,
    colors: palette[scheme],
    shadows: shadowPalette[scheme],
  };
}
