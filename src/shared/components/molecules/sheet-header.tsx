import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";

type SheetHeaderProps = {
  title: string;
  confirmLabel?: string;
  ready?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  back?: boolean;
};

export function SheetHeader({
  title,
  confirmLabel,
  ready = false,
  onConfirm,
  onCancel = () => router.back(),
  back = false,
}: SheetHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.header}>
      <IconButton
        icon={
          back
            ? { ios: "chevron.left", android: "arrow_back" }
            : { ios: "xmark", android: "close" }
        }
        accessibilityLabel={back ? "Retour" : "Annuler"}
        onPress={onCancel}
      />
      <ThemedText variant="headline" accessibilityRole="header">
        {title}
      </ThemedText>
      {onConfirm ? (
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
      ) : (
        <View style={styles.confirm} />
      )}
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
