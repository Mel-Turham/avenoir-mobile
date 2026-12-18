import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { SearchField } from "@/shared/components/molecules/search-field";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { MemberCheckList } from "../components/member-check-list";
import { useChat } from "../hooks/use-chat";
import { addMembers } from "../store/chat-store";

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function AddMembersView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { summaries, members } = useChat();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const conversation = summaries.find(
    (item) => item.conversation.id === id,
  )?.conversation;

  if (!conversation) return null;

  const term = normalize(query.trim());
  const outside = members
    .filter((member) => !conversation.memberIds.includes(member.id))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const visible = term
    ? outside.filter(
        (member) =>
          normalize(member.name).includes(term) ||
          normalize(member.email).includes(term),
      )
    : outside;

  function toggle(memberId: string) {
    setSelected((current) =>
      current.includes(memberId)
        ? current.filter((item) => item !== memberId)
        : [...current, memberId],
    );
  }

  function save() {
    if (!conversation) return;
    addMembers(conversation.id, selected);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      contentContainerStyle={styles.sheet}
    >
      <SheetHeader
        title="Ajouter des membres"
        confirmLabel="Ajouter"
        ready={selected.length > 0}
        onConfirm={save}
      />
      <SearchField
        placeholder="Rechercher un membre…"
        accessibilityLabel="Rechercher un membre"
        onChangeText={setQuery}
      />
      {outside.length === 0 ? (
        <EmptyState
          illustration="done"
          title="Tout le monde est là"
          message="Tous les membres de l’espace sont déjà dans le groupe."
        />
      ) : (
        <>
          <ThemedText variant="footnote" tone="muted" style={styles.label}>
            PAS ENCORE DANS LE GROUPE
          </ThemedText>
          <MemberCheckList
            members={visible}
            selected={selected}
            onToggle={toggle}
          />
          {selected.length ? (
            <ThemedText
              variant="footnote"
              style={[styles.count, { color: colors.primary }]}
            >
              {selected.length > 1
                ? `${selected.length} membres sélectionnés`
                : "1 membre sélectionné"}
            </ThemedText>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[12],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[4],
    marginTop: spacing[2],
  },
  count: {
    fontWeight: "500",
    paddingHorizontal: spacing[4],
  },
  center: {
    textAlign: "center",
    paddingVertical: spacing[6],
  },
});
