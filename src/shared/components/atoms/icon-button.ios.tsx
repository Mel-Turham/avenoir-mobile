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
import { palette as themeColors } from "@/shared/theme";

import type { IconButtonProps } from "./button.types";

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  style,
  appearance,
}: IconButtonProps) {
  const theme = useTheme();
  const colors = appearance ? themeColors[appearance] : theme.colors;

  return (
    <Host matchContents style={style} colorScheme={appearance}>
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
