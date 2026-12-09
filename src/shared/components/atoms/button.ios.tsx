import { Host } from "@expo/ui";
import {
  HStack,
  Image,
  ProgressView,
  RNHostView,
  Button as SwiftUIButton,
  Text,
} from "@expo/ui/swift-ui";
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
  variant = "primary",
  size = "large",
  systemImage,
  leading,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const fill = frame({ maxWidth: Number.POSITIVE_INFINITY });
  const primary = variant === "primary";

  return (
    <Host
      matchContents={{ vertical: true }}
      style={style}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      <SwiftUIButton
        onPress={onPress}
        modifiers={[
          buttonStyle(primary ? "glassProminent" : "glass"),
          buttonBorderShape("capsule"),
          controlSize("large"),
          tint(primary ? colors.primary : colors.foreground),
          disabledModifier(disabled || loading),
        ]}
      >
        {loading ? (
          <ProgressView
            modifiers={[
              tint(primary ? colors.primaryForeground : colors.foreground),
              accessibilityLabel(loadingLabel),
              fill,
            ]}
          />
        ) : (
          <HStack spacing={8} modifiers={[fill]}>
            {leading ? (
              <RNHostView matchContents>{leading}</RNHostView>
            ) : systemImage ? (
              <Image systemName={systemImage} />
            ) : null}
            <Text
              modifiers={[
                font({
                  textStyle: size === "large" ? "headline" : "subheadline",
                  weight: "semibold",
                }),
              ]}
            >
              {title}
            </Text>
          </HStack>
        )}
      </SwiftUIButton>
    </Host>
  );
}
