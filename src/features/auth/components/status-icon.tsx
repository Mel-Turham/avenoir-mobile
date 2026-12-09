import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

type StatusIconProps = {
  icon?: Glyph;
  children?: ReactNode;
};

export function StatusIcon({ icon, children }: StatusIconProps) {
  const { colors } = useTheme();
  const tint = withAlpha(colors.primary, 0.14);
  const glass = isLiquidGlassAvailable();

  return (
    <GlassView
      tintColor={tint}
      style={[
        styles.icon,
        !glass && {
          backgroundColor: tint,
          borderWidth: 1,
          borderColor: colors.border,
        },
      ]}
    >
      {icon ? (
        <SymbolView name={icon} size={30} tintColor={colors.primary} />
      ) : (
        children
      )}
    </GlassView>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
});
