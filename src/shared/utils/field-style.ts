import type { ColorScheme } from "@/shared/hooks/use-theme";
import type { Colors } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

export function fieldStyle(
  colors: Colors,
  scheme: ColorScheme,
  focused: boolean,
) {
  return {
    backgroundColor:
      scheme === "dark"
        ? "rgba(255, 255, 255, 0.05)"
        : "rgba(60, 60, 67, 0.09)",
    borderColor: focused ? colors.ring : colors.border,
    boxShadow: focused
      ? `0 0 0 3px ${withAlpha(colors.primary, scheme === "dark" ? 0.18 : 0.165)}`
      : undefined,
  };
}
