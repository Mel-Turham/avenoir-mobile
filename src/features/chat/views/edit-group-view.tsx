import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import {
  FocusRing,
  useFieldFocus,
} from "@/shared/components/molecules/focus-ring";
import { IdentityPicture } from "@/shared/components/molecules/identity-picture";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { useTheme } from "@/shared/hooks/use-theme";
import { fieldRadius, spacing, type } from "@/shared/theme";
import { fieldStyle } from "@/shared/utils/field-style";

import { groupInitials } from "../components/group-avatar";
import { useChat } from "../hooks/use-chat";
import { updateGroup } from "../state/chat-store";

const nameMax = 60;
const descriptionMax = 280;

export function EditGroupView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, scheme } = useTheme();
  const { summaries } = useChat();
  const summary = summaries.find((item) => item.conversation.id === id);
  const conversation = summary?.conversation;
  const [name, setName] = useState(summary?.title ?? "");
  const [description, setDescription] = useState(
    conversation?.description ?? "",
  );
  const [image, setImage] = useState(conversation?.image);
  const nameFocus = useFieldFocus();
  const descriptionFocus = useFieldFocus();
  const field = fieldStyle(colors, scheme, false);

  if (!conversation) return null;

  const changed =
    name.trim() !== (summary?.title ?? "") ||
    description.trim() !== (conversation.description ?? "") ||
    image !== conversation.image;
  const ready = name.trim().length > 0 && changed;

  function save() {
    if (!conversation) return;
    updateGroup(conversation.id, {
      name: name.trim(),
      description: description.trim() || undefined,
      image,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  const box = {
    backgroundColor: field.backgroundColor,
    borderColor: field.borderColor,
  };

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[6]}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.sheet}
    >
      <SheetHeader
        title="Modifier le groupe"
        confirmLabel="Enregistrer"
        ready={ready}
        onConfirm={save}
      />

      <IdentityPicture
        initials={groupInitials(name || summary?.title || "")}
        color={colors.system[conversation.color]}
        image={image}
        shape="circle"
        actionLabel="Changer l’image"
        caption="JPEG, PNG ou WebP · 5 Mo max."
        onChange={setImage}
        onRemove={() => setImage(undefined)}
      />

      <View style={styles.section}>
        <ThemedText variant="footnote" tone="muted" style={styles.label}>
          NOM DU GROUPE
        </ThemedText>
        <View style={[styles.field, box]}>
          <FocusRing focus={nameFocus} radius={fieldRadius} />
          <TextInput
            accessibilityLabel="Nom du groupe"
            value={name}
            onChangeText={setName}
            onFocus={nameFocus.onFocus}
            onBlur={nameFocus.onBlur}
            placeholder="Nom du groupe"
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            maxLength={nameMax}
            returnKeyType="done"
            style={[styles.input, { color: colors.foreground }]}
          />
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText variant="footnote" tone="muted" style={styles.label}>
          DESCRIPTION
        </ThemedText>
        <View style={[styles.field, styles.area, box]}>
          <FocusRing focus={descriptionFocus} radius={fieldRadius} />
          <TextInput
            accessibilityLabel="Description du groupe"
            value={description}
            onChangeText={setDescription}
            onFocus={descriptionFocus.onFocus}
            onBlur={descriptionFocus.onBlur}
            placeholder="À quoi sert ce groupe ?"
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            maxLength={descriptionMax}
            multiline
            textAlignVertical="top"
            style={[
              styles.input,
              styles.areaInput,
              { color: colors.foreground },
            ]}
          />
        </View>
        <ThemedText variant="caption1" tone="muted" style={styles.count}>
          {description.length} / {descriptionMax}
        </ThemedText>
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[12],
  },
  section: {
    gap: spacing[1.5],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[1],
  },
  field: {
    minHeight: 50,
    justifyContent: "center",
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderRadius: fieldRadius,
    borderCurve: "continuous",
  },
  area: {
    minHeight: 110,
    justifyContent: "flex-start",
    paddingVertical: spacing[3],
  },
  input: {
    fontSize: type.body.fontSize,
  },
  areaInput: {
    minHeight: 84,
  },
  count: {
    textAlign: "right",
    paddingHorizontal: spacing[1],
  },
});
