import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import {
  KeyboardAwareScrollView,
  KeyboardController,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings";
import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, sheetBottom, spacing, surfaces, type } from "@/shared/theme";
import { snackbar } from "@/shared/utils/snackbar";

import {
  addressLabel,
  draftFrom,
  formatAddresses,
  fullDate,
  parseAddresses,
} from "../helpers/format";
import { useMail } from "../hooks/use-mail";
import { sendMail } from "../store/mail-store";
import type { ComposeMode } from "../types";

const titles: Record<ComposeMode, string> = {
  new: "Nouveau message",
  reply: "Répondre",
  replyAll: "Répondre à tous",
  forward: "Transférer",
};

function Field({
  label,
  value,
  onChangeText,
  keyboardType = "default",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: "default" | "email-address";
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.field}>
      <ThemedText variant="subheadline" tone="muted" style={styles.label}>
        {label}
      </ThemedText>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
        autoCorrect={keyboardType !== "email-address"}
        selectionColor={colors.primary}
        style={[styles.input, { color: colors.foreground }]}
      />
    </View>
  );
}

export function MailComposeView() {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useSettings();
  const { accounts, mails, timeFormat } = useMail();
  const params = useLocalSearchParams<{
    mode?: ComposeMode;
    source?: string;
  }>();
  const mode = params.mode ?? "new";
  const source = mails.find((mail) => mail.id === params.source);
  const [accountId, setAccountId] = useState(
    source?.accountId ?? accounts[0]?.id ?? "",
  );
  const account = accounts.find((item) => item.id === accountId);
  const me = { name: profile.name, email: account?.email ?? "" };
  const [initial] = useState(() =>
    source ? draftFrom(source, mode, me) : { to: [], cc: [], subject: "" },
  );
  const [to, setTo] = useState(formatAddresses(initial.to));
  const [cc, setCc] = useState(formatAddresses(initial.cc));
  const [subject, setSubject] = useState(initial.subject);
  const [body, setBody] = useState("");

  const quote =
    source && mode !== "new"
      ? `Le ${fullDate(source.date, timeFormat).toLowerCase()}, ${addressLabel(source.from)} a écrit :\n\n${source.body}`
      : "";
  const ready = Boolean(account) && to.trim().length > 0;

  async function close() {
    if (KeyboardController.isVisible()) await KeyboardController.dismiss();
    router.back();
  }

  async function send() {
    const recipients = parseAddresses(to);
    const copies = parseAddresses(cc);
    if (!recipients || recipients.length === 0 || !copies) {
      snackbar.error({
        title: "Adresse invalide",
        description: "Vérifiez les destinataires du message.",
      });
      return;
    }
    if (!account) return;
    sendMail({
      accountId: account.id,
      from: me,
      to: recipients,
      cc: copies,
      subject: subject.trim(),
      body: quote ? `${body.trim()}\n\n${quote}` : body.trim(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await close();
    snackbar.success({ title: "Message envoyé" });
  }

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[2]}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: surfaces[scheme].sheet }}
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + sheetBottom },
      ]}
    >
      <SheetHeader
        title={titles[mode]}
        confirmLabel="Envoyer"
        ready={ready}
        onConfirm={send}
        onCancel={close}
      />

      <View style={[styles.group, { backgroundColor: surfaces[scheme].group }]}>
        <Field
          label="À"
          value={to}
          onChangeText={setTo}
          keyboardType="email-address"
        />
        <Divider style={styles.divider} />
        <Field
          label="Cc"
          value={cc}
          onChangeText={setCc}
          keyboardType="email-address"
        />
        <Divider style={styles.divider} />
        <View style={styles.field}>
          <ThemedText variant="subheadline" tone="muted" style={styles.label}>
            De
          </ThemedText>
          {accounts.length > 1 ? (
            <SelectMenu
              accessibilityLabel="Compte d’envoi"
              value={accountId}
              onChange={setAccountId}
              options={accounts.map((item) => ({
                value: item.id,
                label: item.email,
              }))}
            />
          ) : (
            <ThemedText variant="body" style={styles.flex}>
              {account?.email}
            </ThemedText>
          )}
        </View>
        <Divider style={styles.divider} />
        <Field label="Objet" value={subject} onChangeText={setSubject} />
      </View>

      <TextInput
        accessibilityLabel="Message"
        value={body}
        onChangeText={setBody}
        multiline
        placeholder="Votre message…"
        placeholderTextColor={colors.placeholder}
        selectionColor={colors.primary}
        textAlignVertical="top"
        style={[styles.body, { color: colors.foreground }]}
      />

      {quote ? (
        <View style={[styles.quote, { borderLeftColor: colors.border }]}>
          <ThemedText variant="footnote" tone="muted" numberOfLines={12}>
            {quote}
          </ThemedText>
        </View>
      ) : null}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  group: {
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 48,
    paddingHorizontal: spacing[4],
  },
  label: {
    width: 44,
  },
  input: {
    flex: 1,
    fontSize: type.body.fontSize,
    paddingVertical: spacing[3],
  },
  flex: {
    flex: 1,
  },
  divider: {
    marginLeft: spacing[4],
  },
  body: {
    minHeight: 200,
    fontSize: type.body.fontSize,
    lineHeight: 24,
    paddingHorizontal: spacing[1],
  },
  quote: {
    borderLeftWidth: 2,
    paddingLeft: spacing[3],
    marginHorizontal: spacing[1],
  },
});
