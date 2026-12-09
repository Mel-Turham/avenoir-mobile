import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { PillButton } from "@/shared/components/atoms/pill-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import { DeleteAccountSheet } from "../components/delete-account-sheet";
import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
  StatusBadge,
} from "../components/settings-parts";
import { sectionMeta } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";
import type { Session } from "../types";

const deviceIcons: Record<Session["kind"], Glyph> = {
  phone: { ios: "iphone", android: "smartphone" },
  laptop: { ios: "laptopcomputer", android: "laptop" },
  tablet: { ios: "ipad", android: "tablet" },
};

type Pending = "others" | null;

export function SecurityView() {
  const { colors } = useTheme();
  const {
    profile,
    updateProfile,
    sessions,
    revokeSession,
    revokeOtherSessions,
  } = useSettings();
  const [pending, setPending] = useState<Pending>(null);
  const [deleting, setDeleting] = useState(false);
  const meta = sectionMeta.security;
  const others = sessions.filter((session) => !session.current);

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <SettingsGroup label="Connexion">
        <SettingsRow
          title="Google"
          subtitle="Connexion avec votre compte Google."
        >
          {profile.googleLinked ? (
            <StatusBadge label="Associé" color={colors.system.green} />
          ) : (
            <PillButton
              title="Associer"
              onPress={() => updateProfile({ googleLinked: true })}
            />
          )}
        </SettingsRow>
        <SettingsRow
          title="Mot de passe"
          subtitle={
            profile.hasPassword
              ? "Vos autres sessions sont déconnectées à chaque changement."
              : "Aucun mot de passe : vous vous connectez avec Google."
          }
        >
          <PillButton
            title={profile.hasPassword ? "Changer" : "Définir"}
            onPress={() => updateProfile({ hasPassword: true })}
          />
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup
        label="Sessions actives"
        footer={
          <ThemedText variant="caption1" tone="muted">
            Emplacement approximatif déduit de l’adresse IP.{" "}
            <ThemedText variant="caption1" tone="primary">
              IP Geolocation by DB-IP
            </ThemedText>
          </ThemedText>
        }
      >
        <View style={styles.note}>
          <ThemedText variant="caption1" tone="muted">
            Les appareils actuellement connectés à votre compte.
          </ThemedText>
        </View>
        {sessions.map((session) => (
          <View key={session.id} style={styles.session}>
            <SymbolView
              name={deviceIcons[session.kind]}
              size={20}
              tintColor={
                session.current ? colors.primary : colors.mutedForeground
              }
              style={styles.device}
            />
            <View style={styles.sessionText}>
              <View style={styles.sessionTitle}>
                <ThemedText variant="subheadline">{session.device}</ThemedText>
                {session.current ? (
                  <StatusBadge label="Actuel" color={colors.primary} />
                ) : null}
              </View>
              <ThemedText variant="caption1" tone="muted">
                {session.location}
              </ThemedText>
              <ThemedText variant="caption1" tone="muted">
                {session.lastActive} · {session.signedIn}
              </ThemedText>
            </View>
            {session.current ? null : (
              <PillButton
                title="Déconnecter"
                tone="neutral"
                onPress={() => revokeSession(session.id)}
              />
            )}
          </View>
        ))}
        {others.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setPending("others")}
            style={styles.action}
          >
            <ThemedText variant="subheadline" tone="destructive">
              Déconnecter les autres
            </ThemedText>
          </Pressable>
        ) : null}
      </SettingsGroup>

      <SettingsGroup
        label="Zone de danger"
        footer="Ces actions sont définitives."
      >
        <SettingsRow
          title="Supprimer le compte"
          subtitle="Supprime votre profil, vos espaces de travail et leurs données."
          destructive
          onPress={() => setDeleting(true)}
        />
      </SettingsGroup>

      <DeleteAccountSheet
        visible={deleting}
        onClose={() => setDeleting(false)}
      />
      <ConfirmDialog
        visible={pending !== null}
        title="Déconnecter les autres sessions ?"
        message="Les autres appareils devront se reconnecter."
        confirmLabel="Déconnecter"
        onConfirm={() => {
          revokeOtherSessions();
          setPending(null);
        }}
        onDismiss={() => setPending(null)}
      />
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  note: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
  session: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
  },
  device: {
    width: 22,
    height: 22,
  },
  sessionText: {
    flex: 1,
    gap: 1,
  },
  sessionTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  action: {
    paddingHorizontal: spacing[3],
    paddingVertical: 12,
  },
});
