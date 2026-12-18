import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { GlossRim } from "@/shared/components/atoms/gloss-rim";
import { useTheme } from "@/shared/hooks/use-theme";
import { gloss } from "@/shared/theme";

export function BrandTile({
  size = 36,
  children,
}: {
  size?: number;
  children: ReactNode;
}) {
  const { colors, scheme } = useTheme();
  const corner = Math.round(size * 0.24);

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: corner,
          backgroundColor: scheme === "dark" ? colors.secondary : colors.card,
          borderColor: colors.border,
        },
        gloss(scheme),
      ]}
    >
      {children}
      <GlossRim radius={corner} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderCurve: "continuous",
  },
});
