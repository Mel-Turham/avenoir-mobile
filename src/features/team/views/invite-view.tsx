import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components/atoms/button";
import { Divider } from "@/shared/components/atoms/divider";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import {
  FocusRing,
  useFieldFocus,
} from "@/shared/components/molecules/focus-ring";
import { TextField } from "@/shared/components/molecules/text-field";
import { useTheme } from "@/shared/hooks/use-theme";
import { fieldRadius, radius, spacing, surfaces, type } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { fieldStyle } from "@/shared/utils/field-style";
import { roleDescriptions, roleLabels } from "../helpers/members";
import { useTeam } from "../hooks/use-team";
import { invite } from "../state/team-store";
import type { Invitation } from "../types";

const MAX_INVITES = 20;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Recipient = { email: string; error?: string };

export function InviteView() {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { workspace, entries, openInvitations } = useTeam();
  const [message, setMessage] = useState("");
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<Invitation["role"]>("member");
  const [submitted, setSubmitted] = useState(false);
  const group = surfaces[scheme].group;
  const field = fieldStyle(colors, scheme, false);
  const focus = useFieldFocus();
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const memberEmails = new Set(
    entries.map((e) => e.member.email.toLowerCase()),
  );
  const pendingEmails = new Set(
    openInvitations.map((i) => i.email.toLowerCase()),
  );

  function check(raw: string): Recipient {
    const email = raw.trim().toLowerCase();
    if (!emailPattern.test(email)) return { email, error: "adresse invalide" };
    if (memberEmails.has(email)) return { email, error: "déjà membre" };
    if (pendingEmails.has(email)) return { email, error: "déjà invité·e" };
    return { email };
  }

  function commit(text: string) {
    const parts = text
      .split(/[\s,;]+/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (!parts.length) return;
    setRecipients((current) => {
      const known = new Set(current.map((r) => r.email));
      const added = parts
        .map(check)
        .filter((r) => !known.has(r.email))
        .slice(0, MAX_INVITES - current.length);
      return [...current, ...added];
    });
  }

  function onChange(text: string) {
    if (/[\s,;]$/.test(text)) {
      commit(text);
      setDraft("");
    } else {
      setDraft(text);
    }
  }

  const all = draft.trim() ? [...recipients, check(draft)] : recipients;
  const invalid = all.filter((r) => r.error);
  const valid = all.filter((r) => !r.error);
  const ready = valid.length > 0 && invalid.length === 0;

  function send() {
    setSubmitted(true);
    if (!ready) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    invite(
      workspace.id,
      valid.map((r) => r.email),
      role,
      message,
    );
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
      <View style={styles.header}>
        <IconButton
          icon={{ ios: "xmark", android: "close" }}
          accessibilityLabel="Fermer"
          onPress={() => router.back()}
        />
        <View style={styles.title}>
          <ThemedText variant="headline" accessibilityRole="header">
            Inviter des membres
          </ThemedText>
          <ThemedText variant="caption1" tone="muted">
            Pour {workspace.name}
          </ThemedText>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={styles.section}>
        <ThemedText variant="footnote" tone="muted" style={styles.label}>
          ADRESSES EMAIL
        </ThemedText>
        <Pressable
          accessible={false}
          onPress={() => input.current?.focus()}
          style={[
            styles.chips,
            {
              backgroundColor: field.backgroundColor,
              borderColor: field.borderColor,
            },
          ]}
        >
          <FocusRing focus={focus} radius={fieldRadius} />
          {recipients.map((recipient) => {
            const tint = recipient.error
              ? colors.destructive
              : colors.foreground;
            return (
              <View
                key={recipient.email}
                style={[
                  styles.chip,
                  {
                    backgroundColor: recipient.error
                      ? withAlpha(colors.destructive, 0.14)
                      : withAlpha(colors.foreground, 0.07),
                  },
                ]}
              >
                <ThemedText variant="subheadline" style={{ color: tint }}>
                  {recipient.email}
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Retirer ${recipient.email}`}
                  hitSlop={8}
                  onPress={() =>
                    setRecipients((current) =>
                      current.filter((r) => r.email !== recipient.email),
                    )
                  }
                >
                  <SymbolView
                    name={{ ios: "xmark", android: "close" }}
                    size={9}
                    weight="bold"
                    tintColor={
                      recipient.error
                        ? colors.destructive
                        : colors.mutedForeground
                    }
                  />
                </Pressable>
              </View>
            );
          })}
          <TextInput
            ref={input}
            accessibilityLabel="Adresses email"
            accessibilityHint="Séparez les adresses par une virgule, un espace ou Entrée"
            onFocus={focus.onFocus}
            onBlur={() => {
              focus.onBlur();
              commit(draft);
              setDraft("");
            }}
            value={draft}
            onChangeText={onChange}
            onSubmitEditing={() => {
              commit(draft);
              setDraft("");
            }}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === "Backspace" && !draft) {
                setRecipients((current) => current.slice(0, -1));
              }
            }}
            submitBehavior="submit"
            placeholder={recipients.length ? "" : "nom@exemple.com"}
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            style={[styles.input, { color: colors.foreground }]}
          />
        </Pressable>
        {submitted && invalid.length ? null : (
          <ThemedText variant="footnote" tone="muted" style={styles.hint}>
            Séparez les adresses par une virgule, un espace ou Entrée.
          </ThemedText>
        )}
        {submitted && invalid.length ? (
          <View style={styles.errors}>
            <ThemedText
              variant="footnote"
              tone="destructive"
              style={styles.medium}
            >
              Retirez les adresses signalées en rouge.
            </ThemedText>
            <ThemedText variant="caption1" tone="muted">
              {invalid.map((r) => `${r.email} : ${r.error}`).join(" · ")}
            </ThemedText>
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <ThemedText variant="footnote" tone="muted" style={styles.label}>
          RÔLE
        </ThemedText>
        <View style={[styles.group, { backgroundColor: group }]}>
          {(["member", "admin"] as const).map((key, index) => (
            <View key={key}>
              {index > 0 ? <Divider style={styles.divider} /> : null}
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: role === key }}
                onPress={() => {
                  if (role !== key) Haptics.selectionAsync();
                  setRole(key);
                }}
                style={styles.role}
              >
                <View style={styles.flex}>
                  <ThemedText variant="body">{roleLabels[key]}</ThemedText>
                  <ThemedText variant="footnote" tone="muted">
                    {roleDescriptions[key]}
                  </ThemedText>
                </View>
                {role === key ? (
                  <SymbolView
                    name={{ ios: "checkmark", android: "check" }}
                    size={15}
                    weight="semibold"
                    tintColor={colors.primary}
                  />
                ) : null}
              </Pressable>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <TextField
          label="Message (facultatif)"
          placeholder="Un petit mot ajouté à l’email d’invitation…"
          multiline
          maxLength={500}
          onChangeText={setMessage}
        />
      </View>

      <Button
        title={
          valid.length > 1
            ? `Envoyer ${valid.length} invitations`
            : "Envoyer l’invitation"
        }
        disabled={valid.length === 0}
        onPress={send}
      />
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    alignItems: "center",
  },
  spacer: {
    width: 36,
  },
  section: {
    gap: spacing[1.5],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[1],
  },
  hint: {
    paddingHorizontal: spacing[1],
  },
  chips: {
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing[1.5],
    padding: spacing[3],
    borderRadius: fieldRadius,
    borderCurve: "continuous",
    minHeight: 56,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[2],
    paddingVertical: 4,
    borderRadius: radius.lg,
  },
  input: {
    flexGrow: 1,
    minWidth: 120,
    fontSize: type.body.fontSize,
    paddingVertical: 4,
  },
  errors: {
    gap: 2,
    paddingHorizontal: spacing[1],
  },
  medium: {
    fontWeight: "600",
  },
  group: {
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  role: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  divider: {
    marginLeft: spacing[4],
  },
});
