import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import {
  GoogleCalendarLogo,
  OutlookLogo,
} from "@/shared/components/atoms/brand-logos";
import { PillButton } from "@/shared/components/atoms/pill-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ActionMenu } from "@/shared/components/molecules/action-menu";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { BrandTile } from "../components/brand-tile";
import { MailBrandLogo } from "../components/mail-brand-logo";
import {
  SettingsGroup,
  SettingsScreen,
  SettingsSwitch,
  StatusBadge,
} from "../components/settings-parts";
import { maxMailAccounts } from "../helpers/mock-data";
import { sectionMeta } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";
import type { MailAccount, MailRealtime } from "../types";

const realtimeLabels: Record<MailRealtime, string> = {
  push: "Réception en temps réel",
  polling: "Vérifiée toutes les 5 min",
};

export function IntegrationsView() {
  const { colors } = useTheme();
  const {
    providers,
    toggleCalendar,
    connectProvider,
    mailAccounts,
    addMailAccount,
    removeMailAccount,
  } = useSettings();
  const [leaving, setLeaving] = useState<MailAccount | null>(null);
  const meta = sectionMeta.integrations;

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <SettingsGroup
        label="Agendas"
        footer={
          <ThemedText variant="caption1" tone="muted">
            Avenoir lit les agendas que vous choisissez et écrit uniquement dans
            un agenda « Avenoir » qu’il crée.{" "}
            <ThemedText variant="caption1" tone="primary">
              Comment nous utilisons vos données Google
            </ThemedText>
          </ThemedText>
        }
      >
        {providers.map((provider) => (
          <View key={provider.id} style={styles.provider}>
            <View style={styles.providerHead}>
              <BrandTile>
                {provider.id === "google" ? (
                  <GoogleCalendarLogo size={20} />
                ) : (
                  <OutlookLogo size={20} />
                )}
              </BrandTile>
              <View style={styles.text}>
                <ThemedText variant="subheadline" style={styles.name}>
                  {provider.name}
                </ThemedText>
                <ThemedText variant="caption1" tone="muted">
                  {provider.description}
                </ThemedText>
              </View>
              {provider.connected ? (
                <StatusBadge label="Connecté" color={colors.system.green} />
              ) : (
                <PillButton
                  title="Connecter"
                  onPress={() => connectProvider(provider.id)}
                />
              )}
            </View>
            {provider.connected && provider.calendars.length > 0 ? (
              <View style={styles.calendars}>
                <ThemedText variant="caption1" style={styles.heading}>
                  Agendas importés
                </ThemedText>
                {provider.calendars.map((calendar) => (
                  <View key={calendar.id} style={styles.calendar}>
                    <View
                      style={[styles.dot, { backgroundColor: calendar.color }]}
                    />
                    <ThemedText
                      variant="footnote"
                      numberOfLines={1}
                      style={styles.text}
                    >
                      {calendar.name}
                    </ThemedText>
                    <SettingsSwitch
                      value={calendar.enabled}
                      onChange={() => toggleCalendar(provider.id, calendar.id)}
                    />
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ))}
      </SettingsGroup>
      <SettingsGroup
        label="Boîtes mail"
        footer={
          <ThemedText variant="caption1" tone="muted">
            Avenoir n’enregistre pas vos e-mails : ils sont lus directement chez
            votre fournisseur. Seuls les accès, chiffrés, sont conservés.{" "}
            <ThemedText variant="caption1" tone="primary">
              En savoir plus
            </ThemedText>
          </ThemedText>
        }
      >
        <View style={styles.mailHeader}>
          <BrandTile>
            <SymbolView
              name={{ ios: "envelope", android: "mail" }}
              size={18}
              tintColor={colors.primary}
            />
          </BrandTile>
          <View style={styles.text}>
            <ThemedText variant="subheadline" style={styles.name}>
              Comptes mail
            </ThemedText>
            <ThemedText variant="caption1" tone="muted">
              {mailAccounts.length === 0
                ? `Connectez jusqu’à ${maxMailAccounts} boîtes mail.`
                : `${mailAccounts.length} sur ${maxMailAccounts} comptes connectés`}
            </ThemedText>
          </View>
          {mailAccounts.length < maxMailAccounts ? (
            <ActionMenu
              title="Ajouter"
              accessibilityLabel="Ajouter un compte mail"
              items={[
                {
                  key: "gmail",
                  label: "Gmail",
                  icon: { ios: "envelope", android: "mail" },
                  onPress: () => addMailAccount("gmail"),
                },
                {
                  key: "outlook",
                  label: "Outlook",
                  icon: { ios: "envelope", android: "mail" },
                  onPress: () => addMailAccount("outlook"),
                },
              ]}
            />
          ) : null}
        </View>
        {mailAccounts.map((account) => (
          <View key={account.id} style={styles.mailRow}>
            <BrandTile>
              <MailBrandLogo brand={account.brand} />
            </BrandTile>
            <View style={styles.text}>
              <ThemedText
                variant="subheadline"
                numberOfLines={1}
                style={styles.name}
              >
                {account.label ?? account.email}
              </ThemedText>
              <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
                {account.email} · {realtimeLabels[account.realtime]}
              </ThemedText>
            </View>
            <ActionMenu
              accessibilityLabel={`Options pour ${account.email}`}
              items={[
                {
                  key: "open",
                  label: "Ouvrir la boîte",
                  icon: { ios: "envelope", android: "mail" },
                  onPress: () => router.push("/messages"),
                },
                {
                  key: "edit",
                  label: "Modifier",
                  icon: { ios: "pencil", android: "edit" },
                  onPress: () => {},
                },
                {
                  key: "disconnect",
                  label: "Déconnecter",
                  icon: {
                    ios: "rectangle.portrait.and.arrow.right",
                    android: "logout",
                  },
                  destructive: true,
                  onPress: () => setLeaving(account),
                },
              ]}
            />
          </View>
        ))}
      </SettingsGroup>
      <ConfirmDialog
        visible={leaving !== null}
        title={`Déconnecter ${leaving?.email ?? ""} ?`}
        message="Vos e-mails ne seront plus accessibles depuis Avenoir."
        confirmLabel="Déconnecter"
        onConfirm={() => {
          if (leaving) removeMailAccount(leaving.id);
          setLeaving(null);
        }}
        onDismiss={() => setLeaving(null)}
      />
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  provider: {
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  providerHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  mailHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  mailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingLeft: spacing[3],
    paddingRight: spacing[1],
    paddingVertical: 10,
  },
  text: {
    flex: 1,
  },
  name: {
    fontWeight: "600",
  },
  calendars: {
    gap: spacing[1],
    paddingLeft: 48,
  },
  heading: {
    fontWeight: "600",
  },
  calendar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
});
