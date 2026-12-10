import { Host } from "@expo/ui";
import { Alert, Button, Text } from "@expo/ui/swift-ui";
import { useEffect, useRef } from "react";
import { ActionSheetIOS, StyleSheet } from "react-native";

import type { ConfirmDialogProps } from "./confirm-dialog.types";

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  presentation = "alert",
  onConfirm,
  onDismiss,
}: ConfirmDialogProps) {
  if (presentation === "sheet") {
    return (
      <ActionSheet
        visible={visible}
        title={title}
        message={message}
        confirmLabel={confirmLabel}
        onConfirm={onConfirm}
        onDismiss={onDismiss}
      />
    );
  }

  return (
    <Host style={styles.anchor}>
      <Alert
        title={title}
        isPresented={visible}
        onIsPresentedChange={(presented) => {
          if (!presented) onDismiss();
        }}
      >
        <Alert.Trigger>
          <Text> </Text>
        </Alert.Trigger>
        <Alert.Actions>
          <Button label={confirmLabel} role="destructive" onPress={onConfirm} />
          <Button label="Annuler" role="cancel" onPress={onDismiss} />
        </Alert.Actions>
        {message ? (
          <Alert.Message>
            <Text>{message}</Text>
          </Alert.Message>
        ) : null}
      </Alert>
    </Host>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
});

function ActionSheet({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onDismiss,
}: Omit<ConfirmDialogProps, "presentation">) {
  const handlers = useRef({ onConfirm, onDismiss });
  handlers.current = { onConfirm, onDismiss };

  useEffect(() => {
    if (!visible) return;
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        message,
        options: [confirmLabel, "Annuler"],
        destructiveButtonIndex: 0,
        cancelButtonIndex: 1,
      },
      (index) => {
        if (index === 0) handlers.current.onConfirm();
        else handlers.current.onDismiss();
      },
    );
  }, [visible, title, message, confirmLabel]);

  return null;
}
