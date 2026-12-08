import { useColorScheme } from "react-native";

import { palette, shadowPalette } from "@/theme";

export function useTheme() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  return {
    scheme,
    colors: palette[scheme],
    shadows: shadowPalette[scheme],
  };
}
