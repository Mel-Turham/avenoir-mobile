import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

export function OnboardingBackdrop() {
  const { colors, scheme } = useTheme();
  const glow = scheme === "dark" ? 0.32 : 0.16;
  const haze = scheme === "dark" ? 0.22 : 0.1;

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: colors.background,
          backgroundImage: [
            `radial-gradient(140% 55% at 50% 0%, ${withAlpha(colors.primary, glow)} 0%, transparent 100%)`,
            `radial-gradient(120% 45% at 15% 100%, ${withAlpha(colors.system.indigo, haze)} 0%, transparent 100%)`,
          ].join(", "),
        },
      ]}
    />
  );
}
