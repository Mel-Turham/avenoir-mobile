import { SymbolView } from "expo-symbols";
import { Linking, Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { TextField } from "@/shared/components/molecules/text-field";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { type PortOption, portLabel } from "../helpers/mail-discovery";
import type { MailServer } from "../types";

export type MailErrors = Record<string, string>;

function ServerField({
  label,
  placeholder,
  value,
  ports,
  error,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: MailServer;
  ports: Record<string, PortOption>;
  error?: string;
  onChange: (value: MailServer) => void;
}) {
  return (
    <TextField
      label={label}
      placeholder={placeholder}
      defaultValue={value.host}
      keyboardType="url"
      autoCapitalize="none"
      error={error}
      onChangeText={(host) => onChange({ ...value, host: host.trim() })}
      accessory={
        <SelectMenu
          variant="chip"
          accessibilityLabel={`Port ${label}`}
          value={String(value.port)}
          options={Object.entries(ports).map(([key, option]) => ({
            value: key,
            label: portLabel(option),
          }))}
          onChange={(key) => {
            const next = ports[key];
            if (next) onChange({ ...value, ...next });
          }}
        />
      }
    />
  );
}

export function MailServerSection({
  open,
  onToggle,
  username,
  onUsernameChange,
  imap,
  onImapChange,
  smtp,
  onSmtpChange,
  imapPorts,
  smtpPorts,
  errors,
}: {
  open: boolean;
  onToggle: () => void;
  username: string;
  onUsernameChange: (value: string) => void;
  imap: MailServer;
  onImapChange: (value: MailServer) => void;
  smtp: MailServer;
  onSmtpChange: (value: MailServer) => void;
  imapPorts: Record<string, PortOption>;
  smtpPorts: Record<string, PortOption>;
  errors: MailErrors;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        hitSlop={spacing[2]}
        onPress={onToggle}
        style={styles.toggle}
      >
        <ThemedText
          variant="subheadline"
          tone="muted"
          style={styles.toggleText}
        >
          Paramètres du serveur
        </ThemedText>
        <SymbolView
          name={
            open
              ? { ios: "chevron.up", android: "expand_less" }
              : { ios: "chevron.down", android: "expand_more" }
          }
          size={12}
          weight="semibold"
          tintColor={colors.mutedForeground}
        />
      </Pressable>
      {open ? (
        <View style={styles.fields}>
          <TextField
            label="Identifiant"
            defaultValue={username}
            autoCapitalize="none"
            autoComplete="username"
            error={errors.username}
            onChangeText={onUsernameChange}
          />
          <ServerField
            label="Réception (IMAP)"
            placeholder="imap.exemple.com"
            value={imap}
            ports={imapPorts}
            error={errors.imap}
            onChange={onImapChange}
          />
          <ServerField
            label="Envoi (SMTP)"
            placeholder="smtp.exemple.com"
            value={smtp}
            ports={smtpPorts}
            error={errors.smtp}
            onChange={onSmtpChange}
          />
        </View>
      ) : null}
    </View>
  );
}

export function AppPasswordHint({
  name,
  url,
}: {
  name: string | null;
  url: string;
}) {
  return (
    <ThemedText variant="footnote" tone="muted">
      {name ?? "Votre fournisseur"} n’accepte pas votre mot de passe habituel.{" "}
      <ThemedText
        variant="footnote"
        tone="primary"
        style={styles.link}
        onPress={() => Linking.openURL(url)}
      >
        Créer un mot de passe d’application
      </ThemedText>
    </ThemedText>
  );
}

export function MailNote({
  text,
  warning = false,
}: {
  text: string;
  warning?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <ThemedText
      variant="footnote"
      tone="muted"
      style={warning ? { color: colors.system.orange } : undefined}
    >
      {text}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing[4],
  },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing[1.5],
  },
  toggleText: {
    fontWeight: "500",
  },
  fields: {
    gap: spacing[5],
  },
  link: {
    fontWeight: "600",
  },
});
