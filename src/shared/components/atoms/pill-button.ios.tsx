import { Host } from "@expo/ui";
import {
  HStack,
  Image,
  Button as SwiftUIButton,
  Text,
} from "@expo/ui/swift-ui";
import {
  buttonBorderShape,
  buttonStyle,
  controlSize,
  font,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";

import type { PillButtonProps } from "./pill-button.types";

export function PillButton({
  title,
  onPress,
  systemImage,
  tone = "accent",
}: PillButtonProps) {
  const { colors } = useTheme();
  const color =
    tone === "neutral"
      ? colors.foreground
      : tone === "destructive"
        ? colors.destructive
        : colors.primary;

  return (
    <Host matchContents>
      <SwiftUIButton
        onPress={onPress}
        modifiers={[
          buttonStyle("bordered"),
          buttonBorderShape("capsule"),
          controlSize("small"),
          tint(color),
        ]}
      >
        <HStack spacing={4}>
          {systemImage ? <Image systemName={systemImage} size={11} /> : null}
          <Text
            modifiers={[font({ textStyle: "footnote", weight: "semibold" })]}
          >
            {title}
          </Text>
        </HStack>
      </SwiftUIButton>
    </Host>
  );
}
