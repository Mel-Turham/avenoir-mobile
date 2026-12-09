import { Host } from "@expo/ui";
import { FilledTonalButton, Text } from "@expo/ui/jetpack-compose";

import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

import type { PillButtonProps } from "./pill-button.types";

export function PillButton({
  title,
  onPress,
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
      <FilledTonalButton
        onClick={onPress}
        colors={{
          containerColor: withAlpha(color, 0.14),
          contentColor: color,
        }}
      >
        <Text style={{ fontSize: 13, fontWeight: "600" }}>{title}</Text>
      </FilledTonalButton>
    </Host>
  );
}
