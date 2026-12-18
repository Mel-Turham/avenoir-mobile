import type { SFSymbol } from "expo-symbols";
import type { ReactElement } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import type { Glyph } from "@/shared/types/glyph";

export type ButtonVariant = "primary" | "secondary" | "destructive" | "ghost";

export type ButtonProps = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: ButtonVariant;
  size?: "small" | "medium" | "large";
  systemImage?: SFSymbol;
  leading?: ReactElement;
  style?: StyleProp<ViewStyle>;
};

export type IconButtonProps = {
  icon: Glyph;
  accessibilityLabel: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  appearance?: "light" | "dark";
};

export const loadingLabel = "Chargement";
