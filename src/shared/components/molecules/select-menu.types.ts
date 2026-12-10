import type { Glyph } from "@/shared/types/glyph";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  icon?: Glyph;
  iconSize?: number;
  variable?: number;
  color?: string;
  initials?: string;
};

export type SelectMenuProps<T extends string> = {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  accessibilityLabel: string;
  label?: string;
  prefix?: string;
  variant?: "chip" | "plain";
  indicator?: "down" | "right";
  active?: boolean;
  accent?: string;
  tone?: string;
};
