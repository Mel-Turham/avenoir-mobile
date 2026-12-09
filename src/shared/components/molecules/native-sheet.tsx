import { BottomSheet, RNHostView } from "@expo/ui";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";

type NativeSheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function NativeSheet({
  visible,
  title,
  onClose,
  children,
}: NativeSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <BottomSheet isPresented={visible} onDismiss={onClose} contentPadding={0}>
      <RNHostView matchContents={{ vertical: true }}>
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing[4]) },
          ]}
        >
          <View style={styles.header}>
            <IconButton
              icon={{ ios: "xmark", android: "close" }}
              accessibilityLabel="Fermer"
              onPress={onClose}
            />
            <ThemedText
              variant="headline"
              accessibilityRole="header"
              style={styles.title}
            >
              {title}
            </ThemedText>
            <View style={styles.placeholder} />
          </View>
          {children}
        </View>
      </RNHostView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
  placeholder: {
    width: 50,
  },
});
