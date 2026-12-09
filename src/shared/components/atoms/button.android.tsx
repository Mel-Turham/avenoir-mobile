import { Host } from "@expo/ui";
import {
  CircularProgressIndicator,
  Button as ComposeButton,
  RNHostView,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxWidth,
  height,
  semantics,
  size,
} from "@expo/ui/jetpack-compose/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight, opacity } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { type ButtonProps, loadingLabel } from "./button.types";

export function Button({
  title,
  onPress,
  disabled,
  loading = false,
  variant = "primary",
  leading,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const container = variant === "primary" ? colors.primary : colors.card;
  const content =
    variant === "primary" ? colors.primaryForeground : colors.foreground;

  return (
    <Host
      matchContents={{ vertical: true }}
      style={style}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      <ComposeButton
        onClick={onPress}
        enabled={!disabled && !loading}
        colors={{
          containerColor: container,
          contentColor: content,
          disabledContainerColor: withAlpha(container, opacity.disabled),
          disabledContentColor: content,
        }}
        modifiers={[fillMaxWidth(), height(controlHeight.lg)]}
      >
        {loading ? (
          <CircularProgressIndicator
            color={content}
            strokeWidth={2}
            modifiers={[
              size(20, 20),
              semantics({ contentDescription: loadingLabel }),
            ]}
          />
        ) : (
          <>
            {leading ? <RNHostView matchContents>{leading}</RNHostView> : null}
            <Text style={{ fontSize: 14, fontWeight: "500" }}>{title}</Text>
          </>
        )}
      </ComposeButton>
    </Host>
  );
}
