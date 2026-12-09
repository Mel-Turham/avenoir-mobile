import { Host } from "@expo/ui";
import { Toggle as SwiftUIToggle } from "@expo/ui/swift-ui";
import {
  accessibilityLabel as accessibilityLabelModifier,
  disabled as disabledModifier,
  labelsHidden,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";

import type { ToggleProps } from "./toggle.types";

export function Toggle({
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
}: ToggleProps) {
  const { colors } = useTheme();

  return (
    <Host matchContents>
      <SwiftUIToggle
        isOn={value}
        onIsOnChange={onChange}
        modifiers={[
          labelsHidden(),
          tint(colors.primary),
          disabledModifier(disabled),
          ...(accessibilityLabel
            ? [accessibilityLabelModifier(accessibilityLabel)]
            : []),
        ]}
      />
    </Host>
  );
}
