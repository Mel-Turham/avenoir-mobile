import { Host } from "@expo/ui";
import { Switch as ComposeSwitch } from "@expo/ui/jetpack-compose";
import { semantics } from "@expo/ui/jetpack-compose/modifiers";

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
