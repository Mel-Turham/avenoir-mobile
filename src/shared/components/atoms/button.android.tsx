import { Host } from "@expo/ui";
import {
  Button as ComposeButton,
  RNHostView,
  Text,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, height } from "@expo/ui/jetpack-compose/modifiers";

import { StyleSheet } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight, opacity } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { type ButtonProps, loadingLabel } from "./button.types";
import { FadeArc } from "./fade-arc";

export function Button({
  title,
  onPress,
  disabled,
  loading = false,
  variant = "primary",
  size = "large",
  leading,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const container =
    variant === "primary"
      ? colors.primary
      : variant === "destructive"
        ? colors.destructive
        : variant === "ghost"
          ? withAlpha(colors.primary, 0)
          : colors.card;
  const content =
    variant === "secondary"
      ? colors.foreground
      : variant === "ghost"
        ? colors.primary
        : colors.primaryForeground;

  return (
    <Host
      matchContents={{ vertical: true }}
      style={[style, loading && styles.loading]}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      <ComposeButton
        onClick={loading ? undefined : onPress}
        enabled={!disabled}
        colors={{
          containerColor: container,
          contentColor: content,
          disabledContainerColor: withAlpha(container, opacity.disabled),
          disabledContentColor: content,
        }}
        modifiers={[
          fillMaxWidth(),
          height(size === "small" ? controlHeight.sm : controlHeight.lg),
        ]}
      >
        {loading ? (
          <RNHostView matchContents>
            <FadeArc color={content} accessibilityLabel={loadingLabel} />
          </RNHostView>
        ) : (
          <>
            {leading ? <RNHostView matchContents>{leading}</RNHostView> : null}
            <Text
              style={{
                fontSize: size === "small" ? 13 : 14,
                fontWeight: "500",
              }}
            >
              {title}
            </Text>
          </>
        )}
      </ComposeButton>
    </Host>
  );
}

const styles = StyleSheet.create({
  loading: {
    opacity: opacity.disabled,
  },
});
