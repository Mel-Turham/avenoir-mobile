import { router } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/shared/components/atoms/icon-button";
import { spacing } from "@/shared/theme";

import { AuthBackdrop } from "./auth-backdrop";

type AuthScreenProps = {
  children: ReactNode;
  footer?: ReactNode;
  back?: boolean;
  centered?: boolean;
};

export function AuthScreen({
  children,
  footer,
  back = false,
  centered = false,
}: AuthScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <AuthBackdrop />
      <KeyboardAwareScrollView
        bottomOffset={spacing[6]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + spacing[2],
            paddingBottom: Math.max(insets.bottom, spacing[4]) + spacing[2],
          },
        ]}
      >
        <View style={styles.top}>
          {back ? (
            <IconButton
              icon={{ ios: "chevron.left", android: "arrow_back" }}
              accessibilityLabel="Retour"
              onPress={() => router.back()}
              style={styles.back}
            />
          ) : null}
        </View>
        <View style={[styles.content, !centered && styles.lifted]}>
          {children}
        </View>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing[6],
  },
  top: {
    minHeight: spacing[12],
    justifyContent: "center",
  },
  back: {
    marginLeft: -spacing[2],
  },
  content: {
    flex: 1,
    justifyContent: "center",
    gap: spacing[4],
  },
  lifted: {
    paddingBottom: spacing[10],
  },
  footer: {
    marginTop: "auto",
    paddingTop: spacing[8],
    gap: spacing[2],
  },
});
