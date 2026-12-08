import type { ReactNode } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

type FragmentCardProps = {
  children: ReactNode;
  tone?: "card" | "popover" | "muted";
  style?: StyleProp<ViewStyle>;
};

export function FragmentCard({
  children,
  tone = "card",
  style,
}: FragmentCardProps) {
  const { colors, shadows } = useTheme();
  const backgroundColor = {
    card: colors.card,
    popover: colors.popover,
    muted: colors.muted,
  }[tone];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor,
          boxShadow: tone === "muted" ? undefined : shadows.float,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius["4xl"],
    borderCurve: "continuous",
    padding: spacing[4],
  },
});
