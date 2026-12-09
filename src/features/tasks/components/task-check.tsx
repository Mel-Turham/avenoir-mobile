import { SymbolView } from "expo-symbols";
import { Pressable } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

type TaskCheckProps = {
  checked: boolean;
  label: string;
  onToggle: () => void;
  size?: number;
};

export function TaskCheck({
  checked,
  label,
  onToggle,
  size = 20,
}: TaskCheckProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      hitSlop={spacing[2]}
      onPress={onToggle}
    >
      <SymbolView
        name={
          checked
            ? { ios: "checkmark.circle.fill", android: "check_circle" }
            : { ios: "circle", android: "radio_button_unchecked" }
        }
        size={size}
        tintColor={checked ? colors.system.green : colors.mutedForeground}
      />
    </Pressable>
  );
}
