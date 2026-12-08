import { Host } from "@expo/ui";
import { Button as SwiftUIButton } from "@expo/ui/swift-ui";
import {
  buttonBorderShape,
  buttonStyle,
  controlSize,
  labelStyle,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";

import type { IconButtonProps } from "./button.types";

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  style,
}: IconButtonProps) {
  const { colors } = useTheme();

  return (
    <Host matchContents style={style}>
      <SwiftUIButton
        systemImage={icon.ios}
        label={accessibilityLabel}
        onPress={onPress}
        modifiers={[
          labelStyle("iconOnly"),
          buttonStyle("glass"),
          buttonBorderShape("circle"),
          controlSize("large"),
          tint(colors.foreground),
        ]}
      />
    </Host>
  );
}
