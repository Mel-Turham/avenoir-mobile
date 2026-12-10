import type { ColorScheme } from "@/shared/hooks/use-theme";
import type { Colors } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { categoryOf } from "../helpers/categories";

export function eventTone(
  colors: Colors,
  scheme: ColorScheme,
  categoryId: string,
) {
  const category = categoryOf(categoryId);
  const accent =
    category.color === "gray"
      ? colors.mutedForeground
      : colors.system[category.color];
  return {
    accent,
    fill: withAlpha(accent, scheme === "dark" ? 0.3 : 0.16),
    strong: withAlpha(accent, scheme === "dark" ? 0.42 : 0.24),
  };
}
