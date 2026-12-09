import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

export function AuthBackdrop() {
  const { colors, scheme } = useTheme();
  const glow = scheme === "dark" ? 0.3 : 0.18;
  const haze = scheme === "dark" ? 0.2 : 0.1;

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: colors.background,
          backgroundImage: [
            `radial-gradient(75% 38% at 100% 0%, ${withAlpha(colors.primary, glow)} 0%, transparent 100%)`,
            `radial-gradient(70% 34% at 0% 62%, ${withAlpha(colors.system.indigo, haze)} 0%, transparent 100%)`,
          ].join(", "),
        },
      ]}
    />
  );
}
