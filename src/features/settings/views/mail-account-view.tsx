import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { type ReactNode, useState } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components/atoms/button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { TextField } from "@/shared/components/molecules/text-field";
import { sheetBottom, spacing } from "@/shared/theme";
import { snackbar } from "@/shared/utils/snackbar";

import { BrandTile } from "../components/brand-tile";
import { MailBrandLogo } from "../components/mail-brand-logo";
import {
  AppPasswordHint,
  type MailErrors,
  MailNote,
  MailServerSection,
} from "../components/mail-server-fields";
import {
  discoverMail,
  emailPattern,
  emptyServer,
  imapPorts,
  type OAuthDiscovery,
  type PasswordDiscovery,
  smtpPorts,
} from "../helpers/mail-discovery";
import { useSettings } from "../providers/settings-provider";
import type { MailAccount, MailServer } from "../types";

type Step =
  | { kind: "email" }
  | { kind: "oauth"; discovery: OAuthDiscovery }
  | { kind: "password"; discovery: PasswordDiscovery | null };

const sameServer = (a: MailServer, b: MailServer) =>
  a.host === b.host && a.port === b.port && a.security === b.security;

function pause() {
  return new Promise((resolve) => setTimeout(resolve, 900));
}

function SheetBody({
  header,
  children,
}: {
  header: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[4]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + sheetBottom },
      ]}
    >
      {header}
      {children}
    </KeyboardAwareScrollView>
  );
}

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <ThemedText variant="footnote" accessibilityRole="alert" tone="destructive">
      {message}
    </ThemedText>
  );
}

function AddAccountForm() {
  const { addMailAccount } = useSettings();
  const [step, setStep] = useState<Step>({ kind: "email" });
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [imap, setImap] = useState(emptyServer(993, "tls"));
  const [smtp, setSmtp] = useState(emptyServer(465, "tls"));
  const [showServers, setShowServers] = useState(false);
  const [errors, setErrors] = useState<MailErrors>({});
  const [busy, setBusy] = useState(false);
  const address = email.trim();

  function done(description: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    snackbar.success({ title: "Boîte mail connectée", description });
    router.back();
  }

  async function submitEmail() {
    if (!emailPattern.test(address)) {
      setErrors({ email: "Adresse e-mail invalide." });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setErrors({});
    setBusy(true);
    const discovery = await discoverMail(address);
    setBusy(false);
    if (discovery.method === "oauth") {
      setStep({ kind: "oauth", discovery });
      return;
    }
    setUsername(discovery.username);
    setImap(discovery.imap);
    setSmtp(discovery.smtp);
    setShowServers(!discovery.verified);
    setStep({ kind: "password", discovery });
  }

  async function connectOAuth(discovery: OAuthDiscovery) {
    setBusy(true);
    await pause();
    addMailAccount({
      email: address,
      label: displayName.trim() || undefined,
      brand: discovery.brand,
    });
    done(address);
  }

  async function submitPassword() {
    if (!password) {
      setErrors({ password: "Mot de passe requis." });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    if (!imap.host || !smtp.host) {
      setShowServers(true);
      setErrors({
        ...(imap.host ? {} : { imap: "Serveur de réception requis." }),
        ...(smtp.host ? {} : { smtp: "Serveur d’envoi requis." }),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setErrors({});
    setBusy(true);
    await pause();
    addMailAccount({
      email: address,
      label: displayName.trim() || undefined,
      brand: "other",
      settings: { username: username.trim() || address, imap, smtp },
    });
    done(address);
  }

  function backToEmail() {
    setErrors({});
    setPassword("");
    setStep({ kind: "email" });
  }

  if (step.kind === "oauth") {
    const { discovery } = step;
    return (
      <SheetBody
        header={<SheetHeader title="Boîte mail" back onCancel={backToEmail} />}
      >
        <View style={styles.detected}>
          <BrandTile size={64}>
            <MailBrandLogo brand={discovery.brand} size={34} />
          </BrandTile>
          <View style={styles.detectedText}>
            <ThemedText variant="title3" style={styles.center}>
              Compte {discovery.providerName} détecté
            </ThemedText>
            <ThemedText
              variant="subheadline"
              tone="muted"
              style={styles.center}
            >
              {address} se connecte de façon sécurisée avec votre compte{" "}
              {discovery.providerName}, sans mot de passe à saisir dans Avenoir.
            </ThemedText>
          </View>
        </View>
        <Button
          title={`Continuer avec ${discovery.providerName}`}
          size="large"
          loading={busy}
          onPress={() => connectOAuth(discovery)}
        />
      </SheetBody>
    );
  }

  if (step.kind === "password") {
    const { discovery } = step;
    const name = discovery?.providerName ?? discovery?.imap.host;
    return (
      <SheetBody
        header={<SheetHeader title={address} back onCancel={backToEmail} />}
      >
        {discovery ? (
          <MailNote
            warning={!discovery.verified}
            text={
              discovery.verified
                ? `${name} · réglages détectés automatiquement.`
                : `${name} · réglages devinés, vérifiez-les avant de continuer.`
            }
          />
        ) : (
          <MailNote
            warning
            text="Serveur introuvable. Renseignez les paramètres de votre messagerie."
          />
        )}

        <TextField
          label={
            discovery?.appPasswordUrl
              ? "Mot de passe d’application"
              : "Mot de passe"
          }
          secure
          autoComplete="current-password"
          error={errors.password}
          onChangeText={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: "" }));
          }}
        >
          {discovery?.appPasswordUrl && !errors.password ? (
            <AppPasswordHint
              name={discovery.providerName}
              url={discovery.appPasswordUrl}
            />
          ) : null}
        </TextField>

        <MailServerSection
          open={showServers}
          onToggle={() => setShowServers((value) => !value)}
          username={username}
          onUsernameChange={setUsername}
          imap={imap}
          onImapChange={setImap}
          smtp={smtp}
          onSmtpChange={setSmtp}
          imapPorts={imapPorts}
          smtpPorts={smtpPorts}
          errors={errors}
        />

        <MailNote text="Avenoir teste la connexion avant d’enregistrer le compte. Votre mot de passe est chiffré et n’est jamais affiché." />

        <FormError message={errors.form} />

        <Button
          title="Connecter"
          size="large"
          loading={busy}
          onPress={submitPassword}
        />
      </SheetBody>
    );
  }

  return (
    <SheetBody header={<SheetHeader title="Ajouter une boîte mail" />}>
      <TextField
        label="Nom affiché"
        accessory={
          <ThemedText variant="footnote" tone="muted">
            Facultatif
          </ThemedText>
        }
        placeholder="Camille Martin"
        autoComplete="name"
        defaultValue={displayName}
        onChangeText={setDisplayName}
      />
      <TextField
        label="Adresse e-mail"
        placeholder="nom@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        defaultValue={email}
        error={errors.email}
        onChangeText={(value) => {
          setEmail(value);
          setErrors({});
        }}
      />
      <MailNote text="Saisissez votre adresse : Avenoir retrouve automatiquement les réglages de votre messagerie." />
      <Button
        title="Continuer"
        size="large"
        loading={busy}
        disabled={address.length === 0}
        onPress={submitEmail}
      />
    </SheetBody>
  );
}

function EditAccountForm({ account }: { account: MailAccount }) {
  const { updateMailAccount } = useSettings();
  const settings = account.settings;
  const imapAccount = account.brand === "other";
  const [displayName, setDisplayName] = useState(account.label ?? "");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(settings?.username ?? "");
  const [imap, setImap] = useState(settings?.imap ?? emptyServer(993, "tls"));
  const [smtp, setSmtp] = useState(settings?.smtp ?? emptyServer(465, "tls"));
  const [showServers, setShowServers] = useState(false);
  const [errors, setErrors] = useState<MailErrors>({});
  const [busy, setBusy] = useState(false);

  const serversChanged =
    Boolean(settings) &&
    (username !== settings?.username ||
      !sameServer(imap, settings?.imap ?? imap) ||
      !sameServer(smtp, settings?.smtp ?? smtp));

  async function submit() {
    if (imapAccount && serversChanged && !password) {
      setErrors({
        password:
          "Saisissez le mot de passe pour enregistrer les nouveaux réglages.",
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    const label = displayName.trim() || undefined;
    if (label === account.label && !password && !serversChanged) {
      router.back();
      return;
    }
    setErrors({});
    setBusy(true);
    await pause();
    updateMailAccount(account.id, {
      label,
      ...(serversChanged
        ? { settings: { username: username.trim(), imap, smtp } }
        : {}),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    snackbar.success({
      title: password ? "Compte reconnecté" : "Compte mis à jour",
      description: account.email,
    });
    router.back();
  }

  return (
    <SheetBody header={<SheetHeader title="Modifier le compte" />}>
      <View style={styles.identity}>
        <BrandTile>
          <MailBrandLogo brand={account.brand} />
        </BrandTile>
        <ThemedText
          variant="subheadline"
          tone="muted"
          numberOfLines={1}
          style={styles.flex}
        >
          {account.email}
        </ThemedText>
      </View>

      <TextField
        label="Nom affiché"
        placeholder={account.email}
        defaultValue={displayName}
        onChangeText={setDisplayName}
      >
        <MailNote text="Visible par vos destinataires et dans la liste de vos comptes." />
      </TextField>

      {imapAccount ? (
        <TextField
          label="Nouveau mot de passe"
          placeholder="Laisser vide pour le garder"
          secure
          autoComplete="current-password"
          error={errors.password}
          onChangeText={(value) => {
            setPassword(value);
            setErrors({});
          }}
        />
      ) : null}

      {imapAccount && settings ? (
        <MailServerSection
          open={showServers}
          onToggle={() => setShowServers((value) => !value)}
          username={username}
          onUsernameChange={setUsername}
          imap={imap}
          onImapChange={setImap}
          smtp={smtp}
          onSmtpChange={setSmtp}
          imapPorts={imapPorts}
          smtpPorts={smtpPorts}
          errors={errors}
        />
      ) : null}

      <FormError message={errors.form} />

      <Button
        title="Enregistrer"
        size="large"
        loading={busy}
        onPress={submit}
      />
    </SheetBody>
  );
}

export function MailAccountView() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { mailAccounts } = useSettings();
  const account = id
    ? mailAccounts.find((entry) => entry.id === id)
    : undefined;

  return account ? (
    <EditAccountForm key={account.id} account={account} />
  ) : (
    <AddAccountForm />
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  detected: {
    alignItems: "center",
    gap: spacing[4],
    paddingVertical: spacing[4],
  },
  detectedText: {
    gap: spacing[2],
  },
  center: {
    textAlign: "center",
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  flex: {
    flex: 1,
  },
});
