import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useWorkspace } from "@/features/workspace";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { useTheme } from "@/shared/hooks/use-theme";
import { type SystemColor, spacing } from "@/shared/theme";

import { IdentityPicture } from "../components/identity-picture";
import { InlineField } from "../components/inline-field";
import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
  StatusBadge,
} from "../components/settings-parts";
import { sectionMeta } from "../helpers/sections";

const workspaceColors: SystemColor[] = [
  "blue",
  "purple",
  "green",
  "yellow",
  "orange",
  "pink",
  "cyan",
  "gray",
];

export function WorkspaceView() {
  const { colors } = useTheme();
  const { workspace, updateWorkspace } = useWorkspace();
  const [confirming, setConfirming] = useState(false);
  const meta = sectionMeta.workspace;
  const team = workspace.kind === "team";
  const tint = (color: SystemColor) =>
    color === "gray" ? colors.mutedForeground : colors.system[color];

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <IdentityPicture
        initials={workspace.initials}
        color={tint(workspace.color)}
        image={workspace.image}
        shape="rounded"
        actionLabel="Ajouter une image"
        caption="JPEG, PNG ou WebP, 5 Mo maximum. Sinon, l’initiale s’affiche sur la couleur de l’espace."
        onChange={(image) => updateWorkspace(workspace.id, { image })}
      />
      <SettingsGroup label="Identité" footer="80 caractères maximum.">
        <InlineField
          key={workspace.id}
          title="Nom"
          value={workspace.name}
          onChange={(name) =>
            updateWorkspace(workspace.id, {
              name: name.slice(0, 80),
              initials:
                name.trim().charAt(0).toUpperCase() || workspace.initials,
            })
          }
        />
        <View style={styles.colors}>
          <SettingsRow
            title="Couleur"
            subtitle="Utilisée pour l’initiale et dans le sélecteur d’espace."
          />
          <View style={styles.swatches}>
            {workspaceColors.map((color) => {
              const selected = color === workspace.color;
              return (
                <Pressable
                  key={color}
                  accessibilityRole="button"
                  accessibilityLabel={color}
                  accessibilityState={{ selected }}
                  onPress={() => updateWorkspace(workspace.id, { color })}
                  style={[
                    styles.ring,
                    { borderColor: selected ? tint(color) : "transparent" },
                  ]}
                >
                  <View
                    style={[styles.swatch, { backgroundColor: tint(color) }]}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </SettingsGroup>
      <SettingsGroup label="Informations">
        <SettingsRow
          title="Type"
          subtitle={
            team
              ? "Un espace partagé avec votre équipe."
              : "Un espace rien qu’à vous."
          }
          value={team ? "Équipe" : "Personnel"}
        />
        <SettingsRow title="Votre rôle">
          <StatusBadge label="Propriétaire" color={colors.system.purple} />
        </SettingsRow>
        {team ? (
          <SettingsRow
            title="Membres"
            value={String(workspace.members ?? 1)}
            onPress={() => {}}
          />
        ) : null}
      </SettingsGroup>
      <SettingsGroup
        label="Zone de danger"
        footer="Ces actions sont définitives."
      >
        <SettingsRow
          title="Supprimer l’espace"
          subtitle="Supprime ses tâches, événements, catégories et messages pour tous les membres."
          destructive
          onPress={() => setConfirming(true)}
        />
      </SettingsGroup>
      <ConfirmDialog
        visible={confirming}
        title={`Supprimer « ${workspace.name} » ?`}
        message="Ses tâches, événements, catégories et messages seront supprimés pour tous les membres."
        confirmLabel="Supprimer"
        onConfirm={() => setConfirming(false)}
        onDismiss={() => setConfirming(false)}
      />
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  colors: {
    paddingBottom: spacing[3],
  },
  swatches: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingHorizontal: spacing[3],
  },
  ring: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 17,
  },
  swatch: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
});
