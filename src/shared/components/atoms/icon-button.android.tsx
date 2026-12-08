import { Host } from "@expo/ui";
import { FilledTonalIconButton, RNHostView } from "@expo/ui/jetpack-compose";
import { semantics, size } from "@expo/ui/jetpack-compose/modifiers";
import { SymbolView } from "expo-symbols";

import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight } from "@/shared/theme";

import type { IconButtonProps } from "./button.types";

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  style,
}: IconButtonProps) {
  const { colors } = useTheme();

  return (
    <Host matchContents style={style}>
      <FilledTonalIconButton
        onClick={onPress}
        colors={{
          containerColor: colors.card,
          contentColor: colors.foreground,
        }}
        modifiers={[
          size(controlHeight.lg, controlHeight.lg),
          semantics({ contentDescription: accessibilityLabel }),
        ]}
      >
        <RNHostView matchContents>
          <SymbolView name={icon} size={22} tintColor={colors.foreground} />
        </RNHostView>
      </FilledTonalIconButton>
    </Host>
  );
}
