import { Host, TextInput } from "@expo/ui";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components/atoms/button";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import {
  FocusRing,
  useFieldFocus,
} from "@/shared/components/molecules/focus-ring";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, type SystemColor, spacing, type } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { SectionLabel } from "../components/detail-group";
import {
  columnColors,
  columnIconOrder,
  columnIcons,
  slugify,
  surfaces,
} from "../helpers/meta";
import { columnColor } from "../helpers/options";
import { useTasks } from "../providers/tasks-provider";
import type { ColumnIcon } from "../types";

export function NewBoardView() {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { columns, addColumn } = useTasks();
  const [label, setLabel] = useState("");
  const [color, setColor] = useState<SystemColor>("blue");
  const [icon, setIcon] = useState<ColumnIcon>("bookmark");
  const [error, setError] = useState<string | null>(null);
  const focus = useFieldFocus();
  const tint = columnColor(colors, { id: "", label, color, icon });

  function save() {
    const clean = label.trim();
    if (!clean) {
      setError("Le nom est obligatoire.");
      return;
    }
    if (
      columns.some(
        (column) => column.label.toLowerCase() === clean.toLowerCase(),
      )
    ) {
      setError("Un board porte déjà ce nom.");
      return;
    }
    const base = slugify(clean) || "board";
    let id = base;
    let n = 2;
    while (columns.some((column) => column.id === id)) {
      id = `${base}_${n}`;
      n += 1;
    }
    addColumn({ id, label: clean, color, icon });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[2]}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: surfaces[scheme].sheet }}
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + spacing[4] },
      ]}
    >
      <View style={styles.header}>
        <IconButton
          icon={{ ios: "xmark", android: "close" }}
          accessibilityLabel="Annuler"
          onPress={() => router.back()}
        />
        <ThemedText variant="headline" accessibilityRole="header">
          Nouveau board
        </ThemedText>
        <View style={styles.spacer} />
      </View>

      <ThemedText variant="footnote" tone="muted" style={styles.intro}>
        Ajoutez une colonne au tableau des tâches avec une icône et une couleur.
      </ThemedText>

      <View style={styles.block}>
        <SectionLabel>Nom</SectionLabel>
        <View
          style={[styles.field, { backgroundColor: surfaces[scheme].group }]}
        >
          <FocusRing focus={focus} radius={radius.xl} />
          <SymbolView
            name={columnIcons[icon].glyph}
            size={18}
            tintColor={tint}
          />
          <View style={styles.input}>
            <Host matchContents={{ vertical: true }}>
              <TextInput
                accessibilityLabel="Nom du board"
                onFocus={focus.onFocus}
                onBlur={focus.onBlur}
                placeholder="Ex. : En revue"
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.primary}
                onChangeText={(value) => {
                  setLabel(value);
                  setError(null);
                }}
                textStyle={{
                  fontSize: type.body.fontSize,
                  fontWeight: "600",
                  color: colors.foreground,
                }}
              />
            </Host>
          </View>
        </View>
        {error ? (
          <ThemedText variant="footnote" style={{ color: colors.system.red }}>
            {error}
          </ThemedText>
        ) : null}
      </View>

      <View style={styles.block}>
        <SectionLabel>Icône</SectionLabel>
        <View style={styles.grid}>
          {columnIconOrder.map((key) => {
            const selected = key === icon;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={columnIcons[key].label}
                accessibilityState={{ selected }}
                onPress={() => {
                  setIcon(key);
                  Haptics.selectionAsync();
                }}
                style={[
                  styles.tile,
                  {
                    backgroundColor: groupedFill[scheme],
                    borderColor: selected ? tint : "transparent",
                  },
                ]}
              >
                <SymbolView
                  name={columnIcons[key].glyph}
                  size={18}
                  tintColor={selected ? tint : colors.mutedForeground}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.block}>
        <SectionLabel>Couleur</SectionLabel>
        <View style={styles.grid}>
          {columnColors.map((key) => {
            const selected = key === color;
            const swatch =
              key === "gray" ? colors.mutedForeground : colors.system[key];
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key}
                accessibilityState={{ selected }}
                onPress={() => {
                  setColor(key);
                  Haptics.selectionAsync();
                }}
                style={[
                  styles.swatchRing,
                  { borderColor: selected ? swatch : "transparent" },
                ]}
              >
                <View style={[styles.swatch, { backgroundColor: swatch }]} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <Button
        size="medium"
        title="Créer le board"
        disabled={label.trim().length === 0}
        onPress={save}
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
  spacer: {
    width: 36,
  },
  intro: {
    marginTop: -spacing[2],
    textAlign: "center",
  },
  block: {
    gap: spacing[2],
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  input: {
    flex: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tile: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  swatchRing: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 18,
  },
  swatch: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
});
