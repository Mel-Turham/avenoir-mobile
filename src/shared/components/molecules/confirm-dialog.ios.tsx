import { Host } from "@expo/ui";
import { Alert, Button, Text } from "@expo/ui/swift-ui";
import { StyleSheet } from "react-native";

import type { ConfirmDialogProps } from "./confirm-dialog.types";

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onDismiss,
}: ConfirmDialogProps) {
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
