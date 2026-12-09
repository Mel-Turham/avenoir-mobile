import type { SFSymbol } from "expo-symbols";

export type PillButtonProps = {
  title: string;
  onPress?: () => void;
  systemImage?: SFSymbol;
  tone?: "accent" | "neutral" | "destructive";
};
