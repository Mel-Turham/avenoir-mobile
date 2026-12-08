import type { StyleProp, ViewStyle } from "react-native";

export type ButtonProps = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const loadingLabel = "Chargement";
