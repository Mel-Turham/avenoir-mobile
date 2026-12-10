import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ColorSwatches } from "@/shared/components/molecules/color-swatches";
import { IdentityPicture } from "@/shared/components/molecules/identity-picture";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { TextField } from "@/shared/components/molecules/text-field";
import { useTheme } from "@/shared/hooks/use-theme";
import { type SystemColor, spacing } from "@/shared/theme";

import { WORKSPACE_NAME_MAX, workspaceColors } from "../helpers/limits";
import { useWorkspace } from "../providers/workspace-provider";

export function NewWorkspaceView() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { createWorkspace, isNameTaken } = useWorkspace();
  const [name, setName] = useState("");
  const [color, setColor] = useState<SystemColor>("blue");
  const [image, setImage] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const tint = (key: SystemColor) =>
    key === "gray" ? colors.mutedForeground : colors.system[key];

  function save() {
    const clean = name.trim();
    if (!clean) {
      setError("Le nom est obligatoire.");
      return;
    }
    if (isNameTaken(clean)) {
      setError("Un espace porte déjà ce nom.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    createWorkspace({ name: clean, color, image });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[4]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + spacing[4] },
      ]}
    >
      <SheetHeader
        title="Nouvel espace de travail"
        confirmLabel="Créer l’espace"
        ready={name.trim().length > 0}
        onConfirm={save}
      />

      <IdentityPicture
        initials={name.trim().charAt(0).toUpperCase() || "A"}
        color={tint(color)}
        image={image}
        shape="rounded"
        actionLabel="Ajouter une image"
        caption="JPEG, PNG ou WebP, 5 Mo maximum. Sinon, l’initiale s’affiche sur la couleur de l’espace."
        onChange={setImage}
      />

      <TextField
        label="Nom"
        placeholder="Ex. : Agence Nova"
        maxLength={WORKSPACE_NAME_MAX}
        error={error}
        onChangeText={(value) => {
          setName(value);
          setError(null);
        }}
      />

      <View style={styles.block}>
        <ThemedText variant="subheadline" style={styles.label}>
          Couleur
        </ThemedText>
        <ColorSwatches
          options={workspaceColors}
          value={color}
          onChange={setColor}
        />
      </View>

      <ThemedText variant="footnote" tone="muted">
        Chaque espace a ses propres événements, tâches, catégories et membres.
      </ThemedText>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  block: {
    gap: spacing[2],
  },
  label: {
    fontWeight: "500",
  },
});
