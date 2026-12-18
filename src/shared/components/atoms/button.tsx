import { Host, Button as UniversalButton } from "@expo/ui";

import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight, opacity, radius } from "@/shared/theme";

import { type ButtonProps, loadingLabel } from "./button.types";

export function Button({
  title,
  onPress,
  disabled,
  loading = false,
  variant = "primary",
  size = "large",
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const inactive = disabled || loading;

  return (
    <Host
      matchContents={{ vertical: true }}
      style={style}
      accessibilityState={{ disabled: inactive, busy: loading }}
    >
      <UniversalButton
        label={loading ? `${loadingLabel}…` : title}
        onPress={onPress}
        disabled={inactive}
        style={{
          width: "100%",
          height: size === "small" ? controlHeight.sm : controlHeight.lg,
          backgroundColor:
            variant === "primary"
              ? colors.primary
              : variant === "destructive"
                ? colors.destructive
                : variant === "ghost"
                  ? "transparent"
                  : colors.card,
          borderRadius: radius.full,
          opacity: inactive ? opacity.disabled : 1,
        }}
      />
    </Host>
  );
}
