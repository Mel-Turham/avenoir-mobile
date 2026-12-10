import { Host } from "@expo/ui";
import { HorizontalDivider } from "@expo/ui/jetpack-compose";
import type { StyleProp, ViewStyle } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();

  return (
    <Host matchContents={{ vertical: true }} style={style}>
      <HorizontalDivider color={colors.border} />
    </Host>
  );
}
