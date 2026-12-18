import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";

type SheetHeaderProps = {
  title: string;
  confirmLabel: string;
  ready: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
};

export function SheetHeader({
  title,
  confirmLabel,
  ready,
  onConfirm,
  onCancel = () => router.back(),
}: SheetHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.header}>
      <IconButton
        icon={{ ios: "xmark", android: "close" }}
        accessibilityLabel="Annuler"
        onPress={onCancel}
      />
      <ThemedText variant="headline" accessibilityRole="header">
        {title}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={confirmLabel}
        accessibilityState={{ disabled: !ready }}
        onPress={ready ? onConfirm : undefined}
        style={[
          styles.confirm,
          { backgroundColor: colors.primary, opacity: ready ? 1 : 0.4 },
        ]}
      >
        <SymbolView
          name={{ ios: "checkmark", android: "check" }}
          size={18}
          weight="semibold"
          tintColor={colors.primaryForeground}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  confirm: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
