import { Text, type TextProps } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { type TextVariant, type } from "@/shared/theme";

type ThemedTextProps = TextProps & {
  variant?: TextVariant;
  tone?: "default" | "muted" | "primary" | "destructive";
};

export function ThemedText({
  variant = "body",
  tone = "default",
  style,
  ...props
}: ThemedTextProps) {
  const { colors } = useTheme();
  const color = {
    default: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
    destructive: colors.destructive,
  }[tone];

  return <Text style={[type[variant], { color }, style]} {...props} />;
}
