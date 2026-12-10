import type { ColorScheme } from "@/shared/hooks/use-theme";
import type { Colors } from "@/shared/theme";
import { mix } from "@/shared/utils/color";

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
  const dark = scheme === "dark";
  const base = dark ? colors.card : colors.background;
  const fill = mix(accent, base, dark ? 0.16 : 0.09);
  const text =
    category.color in colors.systemText
      ? colors.systemText[category.color as keyof Colors["systemText"]]
      : accent;
  const title = dark ? text : colors.foreground;
  return {
    accent,
    fill,
    strong: mix(accent, base, dark ? 0.26 : 0.16),
    title,
    detail: dark ? mix(text, fill, 0.72) : colors.mutedForeground,
  };
}
