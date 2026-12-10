import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, Fragment, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Avatar } from "@/shared/components/atoms/avatar";
import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import {
  FocusRing,
  useFieldFocus,
} from "@/shared/components/molecules/focus-ring";
import { SearchField } from "@/shared/components/molecules/search-field";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { useTheme } from "@/shared/hooks/use-theme";
import { fieldRadius, radius, spacing, surfaces, type } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { fieldStyle } from "@/shared/utils/field-style";

import { useChat } from "../hooks/use-chat";
import { createConversation } from "../state/chat-store";

const nameMax = 60;

const easeOut = Easing.bezier(0.23, 1, 0.32, 1);
const easeInOut = Easing.bezier(0.77, 0, 0.175, 1);
const chipIn = () => {
  "worklet";
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.6 }] },
    animations: {
      opacity: withTiming(1, { duration: 140, easing: easeOut }),
      transform: [
        { scale: withSpring(1, { duration: 380, dampingRatio: 0.55 }) },
      ],
    },
  };
};
const chipOut = () => {
  "worklet";
  return {
    initialValues: { opacity: 1, transform: [{ scale: 1 }] },
    animations: {
      opacity: withTiming(0, { duration: 160, easing: easeOut }),
      transform: [
        { scale: withTiming(0.6, { duration: 160, easing: easeOut }) },
      ],
    },
  };
};
const chipMove = LinearTransition.duration(220).easing(easeInOut);
const stripOut = FadeOut.duration(150).easing(easeOut);
const rowIn = FadeIn.duration(180).easing(easeOut);

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function NewConversationView() {
  const { colors, scheme } = useTheme();
  const { members, meId, workspace } = useChat();
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const focus = useFieldFocus();
  const chipsRef = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const field = fieldStyle(colors, scheme, false);
  const others = members
    .filter((member) => member.id !== meId)
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const term = normalize(query.trim());
  const visible = term
    ? others.filter((member) => normalize(member.name).includes(term))
    : others;
  const group = selected.length > 1;

  function toggle(id: string) {
    Haptics.selectionAsync();
    if (!selected.includes(id)) {
      chipsRef.current?.scrollTo({ x: 0, animated: true });
    }
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [id, ...current],
    );
  }

  function create() {
    const id = createConversation({
      workspaceId: workspace.id,
      meId,
      memberIds: selected,
      name: group ? name : undefined,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
    setTimeout(
      () => router.push({ pathname: "/messages/[id]", params: { id } }),
      250,
    );
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      contentContainerStyle={styles.sheet}
    >
      <SheetHeader
        title="Nouvelle discussion"
        confirmLabel={group ? "Créer le groupe" : "Démarrer la discussion"}
        ready={selected.length > 0}
        onConfirm={create}
      />

      {selected.length ? (
        <Animated.ScrollView
          ref={chipsRef}
          entering={rowIn}
          exiting={stripOut}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={styles.chipsScroll}
          contentContainerStyle={styles.chips}
        >
          {selected.map((id) => {
            const member = others.find((item) => item.id === id);
            if (!member) return null;
            return (
              <Animated.View
                key={id}
                entering={chipIn}
                exiting={chipOut}
                layout={chipMove}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Retirer ${member.name}`}
                  onPress={() => toggle(id)}
                  style={[
                    styles.chip,
                    { backgroundColor: withAlpha(colors.primary, 0.12) },
                  ]}
                >
                  <Avatar
                    initials={member.initials}
                    color={member.color}
                    size={20}
                  />
                  <ThemedText
                    variant="subheadline"
                    style={[styles.chipText, { color: colors.primary }]}
                  >
                    {member.name.split(" ")[0]}
                  </ThemedText>
                  <SymbolView
                    name={{ ios: "xmark", android: "close" }}
                    size={9}
                    weight="bold"
                    tintColor={colors.primary}
                  />
                </Pressable>
              </Animated.View>
            );
          })}
        </Animated.ScrollView>
      ) : null}

      {group ? (
        <View style={styles.section}>
          <ThemedText variant="footnote" tone="muted" style={styles.label}>
            NOM DU GROUPE
          </ThemedText>
          <View
            style={[
              styles.nameField,
              {
                backgroundColor: field.backgroundColor,
                borderColor: field.borderColor,
              },
            ]}
          >
            <FocusRing focus={focus} radius={fieldRadius} />
            <TextInput
              accessibilityLabel="Nom du groupe"
              value={name}
              onChangeText={setName}
              onFocus={focus.onFocus}
              onBlur={focus.onBlur}
              placeholder="Lancement v2"
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.primary}
              maxLength={nameMax}
              returnKeyType="done"
              style={[styles.nameInput, { color: colors.foreground }]}
            />
          </View>
        </View>
      ) : null}

      <SearchField
        placeholder="Rechercher un membre…"
        accessibilityLabel="Rechercher un membre"
        onChangeText={setQuery}
      />

      <View style={[styles.group, { backgroundColor: surfaces[scheme].group }]}>
        {visible.map((member, index) => {
          const checked = selected.includes(member.id);
          return (
            <Fragment key={member.id}>
              {index > 0 ? <Divider style={styles.divider} /> : null}
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                onPress={() => toggle(member.id)}
                style={({ pressed }) => [
                  styles.row,
                  pressed && {
                    backgroundColor: withAlpha(colors.foreground, 0.05),
                  },
                ]}
              >
                <Avatar
                  initials={member.initials}
                  color={member.color}
                  size={32}
                />
                <ThemedText variant="body" style={styles.flex}>
                  {member.name}
                </ThemedText>
                <View
                  style={[
                    styles.check,
                    checked
                      ? {
                          backgroundColor: colors.primary,
                          borderColor: colors.primary,
                        }
                      : { borderColor: withAlpha(colors.foreground, 0.25) },
                  ]}
                >
                  {checked ? (
                    <SymbolView
                      name={{ ios: "checkmark", android: "check" }}
                      size={11}
                      weight="bold"
                      tintColor={colors.primaryForeground}
                    />
                  ) : null}
                </View>
              </Pressable>
            </Fragment>
          );
        })}
        {visible.length === 0 ? (
          <ThemedText variant="subheadline" tone="muted" style={styles.none}>
            Aucun membre ne correspond.
          </ThemedText>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[12],
  },
  chipsScroll: {
    marginHorizontal: -spacing[4],
    flexGrow: 0,
  },
  chips: {
    gap: spacing[2],
    paddingHorizontal: spacing[4],
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingLeft: 4,
    paddingRight: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipText: {
    fontWeight: "600",
  },
  section: {
    gap: spacing[1.5],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[1],
  },
  nameField: {
    height: 50,
    justifyContent: "center",
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderRadius: fieldRadius,
    borderCurve: "continuous",
  },
  nameInput: {
    fontSize: type.body.fontSize,
  },
  group: {
    borderRadius: radius["3xl"],
    borderCurve: "continuous",
    overflow: "hidden",
    paddingVertical: spacing[1],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
  },
  flex: {
    flex: 1,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    marginLeft: spacing[4] + 32 + spacing[3],
  },
  none: {
    textAlign: "center",
    paddingVertical: spacing[6],
  },
});
