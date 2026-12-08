import { Host } from "@expo/ui";
import { ProgressView, Button as SwiftUIButton, Text } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  disabled as disabledModifier,
  font,
  frame,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";

import { type ButtonProps, loadingLabel } from "./button.types";

export function Button({
  title,
  onPress,
  disabled,
  loading = false,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const fill = frame({ maxWidth: Number.POSITIVE_INFINITY });

  return (
    <Host
      matchContents={{ vertical: true }}
      style={style}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      <SwiftUIButton
        onPress={onPress}
        modifiers={[
          buttonStyle("borderedProminent"),
          buttonBorderShape("capsule"),
          controlSize("large"),
          tint(colors.primary),
          disabledModifier(disabled || loading),
        ]}
      >
        {loading ? (
          <ProgressView
            modifiers={[
              tint(colors.primaryForeground),
              accessibilityLabel(loadingLabel),
              fill,
            ]}
          />
        ) : (
          <Text
            modifiers={[
              font({ textStyle: "headline", weight: "semibold" }),
              fill,
            ]}
          >
            {title}
          </Text>
        )}
      </SwiftUIButton>
    </Host>
  );
}
