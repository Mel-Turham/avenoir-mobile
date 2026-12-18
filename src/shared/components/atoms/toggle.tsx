import { Host } from "@expo/ui";
import { Switch as ComposeSwitch } from "@expo/ui/jetpack-compose";
import { semantics } from "@expo/ui/jetpack-compose/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";

import { smallToggle, type ToggleProps } from "./toggle.types";

export function Toggle({
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
  size = "regular",
}: ToggleProps) {
  const { colors } = useTheme();

  return (
    <Host matchContents style={size === "small" ? smallToggle : undefined}>
      <ComposeSwitch
        value={value}
        enabled={!disabled}
        onCheckedChange={onChange}
        colors={{
          checkedTrackColor: colors.primary,
          checkedThumbColor: colors.primaryForeground,
          checkedBorderColor: colors.primary,
          uncheckedTrackColor: colors.switchOff,
          uncheckedThumbColor: colors.mutedForeground,
          uncheckedBorderColor: colors.mutedForeground,
        }}
        modifiers={
          accessibilityLabel
            ? [semantics({ contentDescription: accessibilityLabel })]
            : []
        }
      />
    </Host>
  );
}
