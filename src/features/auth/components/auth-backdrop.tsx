import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

export function AuthBackdrop() {
  const { colors, scheme } = useTheme();
  const glow = withAlpha(colors.primary, scheme === "dark" ? 0.12 : 0.07);

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: colors.background,
          backgroundImage: `radial-gradient(75% 38% at 100% 0%, ${glow} 0%, transparent 100%)`,
        },
      ]}
    />
  );
}
