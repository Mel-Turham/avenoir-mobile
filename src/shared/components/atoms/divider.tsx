import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.line, { backgroundColor: colors.border }, style]} />
  );
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
  },
});
