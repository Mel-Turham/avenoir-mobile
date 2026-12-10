import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "@/shared/components/atoms/button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { NativeSheet } from "@/shared/components/molecules/native-sheet";
import { TextField } from "@/shared/components/molecules/text-field";
import { spacing } from "@/shared/theme";

import {
  type DeleteAccountErrors,
  deleteConfirmation,
  validateDeleteAccount,
} from "../helpers/delete-account";
import { useSettings } from "../providers/settings-provider";

type DeleteAccountSheetProps = {
  visible: boolean;
  onClose: () => void;
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <ThemedText variant="caption1" tone="destructive">
      {message}
    </ThemedText>
  );
}

export function DeleteAccountSheet({
  visible,
  onClose,
}: DeleteAccountSheetProps) {
  const { profile } = useSettings();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<DeleteAccountErrors>({});
  const [pending, setPending] = useState(false);

  function close() {
    if (pending) return;
    setPassword("");
    setConfirm("");
    setErrors({});
    onClose();
  }

  function submit() {
    const next = validateDeleteAccount(
      { password, confirm },
      profile.hasPassword,
    );
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setPending(true);
    setTimeout(() => {
      setPending(false);
      onClose();
      router.dismissAll();
      router.replace("/sign-in");
    }, 1200);
  }

  return (
    <NativeSheet visible={visible} title="Supprimer le compte" onClose={close}>
      <ThemedText variant="subheadline" tone="muted" style={styles.intro}>
        Votre profil, vos espaces de travail et leurs données seront
        définitivement supprimés. Cette action est irréversible.
      </ThemedText>
      {visible && profile.hasPassword ? (
        <TextField
          label="Mot de passe"
          secure
          autoComplete="current-password"
          placeholder="Votre mot de passe"
          onChangeText={setPassword}
        >
          <FieldError message={errors.password} />
        </TextField>
      ) : null}
      {visible ? (
        <TextField
          label={`Saisissez ${deleteConfirmation} pour confirmer`}
          placeholder={deleteConfirmation}
          autoCapitalize="characters"
          onChangeText={setConfirm}
        >
          <FieldError message={errors.confirm} />
        </TextField>
      ) : null}
      <View style={styles.actions}>
        <Button
          title="Supprimer le compte"
          variant="destructive"
          loading={pending}
          onPress={submit}
        />
        <Button
          title="Annuler"
          variant="secondary"
          disabled={pending}
          onPress={close}
        />
      </View>
    </NativeSheet>
  );
}

const styles = StyleSheet.create({
  intro: {
    textAlign: "center",
    paddingHorizontal: spacing[2],
    marginTop: -spacing[2],
  },
  actions: {
    gap: spacing[3],
  },
});
