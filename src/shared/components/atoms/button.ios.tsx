import { Host } from "@expo/ui";
import {
  HStack,
  Image,
  RNHostView,
  Button as SwiftUIButton,
  Text,
} from "@expo/ui/swift-ui";
import {
  buttonBorderShape,
  buttonStyle,
  controlSize,
  disabled as disabledModifier,
  font,
  frame,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { StyleSheet } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { opacity } from "@/shared/theme";

import { type ButtonProps, loadingLabel } from "./button.types";
import { FadeArc } from "./fade-arc";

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
  const ghost = variant === "ghost";
  const primary = variant === "primary" || variant === "destructive";
  const accent =
    variant === "destructive" ? colors.destructive : colors.primary;

  return (
    <Host
      matchContents={{ vertical: true }}
      style={[style, loading && styles.loading]}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      <SwiftUIButton
        onPress={loading ? undefined : onPress}
        modifiers={[
          buttonStyle(
            ghost ? "borderless" : primary ? "glassProminent" : "glass",
          ),
          buttonBorderShape("capsule"),
          controlSize(size === "small" ? "regular" : "large"),
          tint(primary || ghost ? accent : colors.foreground),
          disabledModifier(Boolean(disabled) && !loading),
        ]}
      >
        {loading ? (
          <HStack modifiers={[fill]}>
            <RNHostView matchContents>
              <FadeArc
                color={
                  primary
                    ? colors.primaryForeground
                    : ghost
                      ? colors.primary
                      : colors.foreground
                }
                accessibilityLabel={loadingLabel}
              />
            </RNHostView>
          </HStack>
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

const styles = StyleSheet.create({
  loading: {
    opacity: opacity.disabled,
  },
});
