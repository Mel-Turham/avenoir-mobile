import type { Glyph } from "@/shared/types/glyph";

export type ActionMenuItem = {
  key: string;
  label: string;
  icon: Glyph;
  destructive?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export type ActionMenuProps = {
  accessibilityLabel: string;
  title?: string;
  items: ActionMenuItem[];
};
