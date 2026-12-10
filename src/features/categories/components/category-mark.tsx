import { SymbolView } from "expo-symbols";

import { useTheme } from "@/shared/hooks/use-theme";

import { categoryIcons } from "../helpers/icons";
import type { Category } from "../types";

export function CategoryMark({
  category,
  size = 14,
}: {
  category: Category;
  size?: number;
}) {
  const { colors } = useTheme();

  return (
    <SymbolView
      name={categoryIcons[category.icon].glyph}
      size={size}
      tintColor={colors.system[category.color]}
    />
  );
}
