import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { SheetHeader } from "@/shared/components/molecules/sheet-header";
import { TextField } from "@/shared/components/molecules/text-field";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";
import { CategoryTile } from "../components/category-tile";
import {
  type CategoryIcon,
  categoryIconOrder,
  categoryIcons,
} from "../helpers/icons";
import {
  CATEGORY_DESCRIPTION_MAX,
  CATEGORY_NAME_MAX,
  categoryColors,
} from "../helpers/limits";
import {
  createCategory,
  isNameTaken,
  saveCategory,
  useCategories,
} from "../state/categories-store";
import type { CategoryColor } from "../types";

const colorNames: Record<CategoryColor, string> = {
  blue: "Bleu",
  purple: "Violet",
  pink: "Rose",
  orange: "Orange",
  yellow: "Jaune",
  green: "Vert",
  cyan: "Cyan",
  gray: "Gris",
};

export function CategoryFormView() {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const categories = useCategories();
  const existing = categories.find((category) => category.id === id);
  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [color, setColor] = useState<CategoryColor>(existing?.color ?? "blue");
  const [icon, setIcon] = useState<CategoryIcon>(existing?.icon ?? "tag");
  const [error, setError] = useState<string | null>(null);
  const accent = colors.system[color];
  const preview = name.trim() || "Nouvelle catégorie";

  function save() {
    const clean = name.trim();
    if (!clean) {
      setError("Le nom est obligatoire.");
      return;
    }
    if (isNameTaken(clean, existing?.id)) {
      setError("Une catégorie porte déjà ce nom.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    const input = {
      name: clean,
      color,
      icon,
      description: description.trim() || undefined,
    };
    if (existing) saveCategory({ ...existing, ...input });
    else createCategory(input);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <KeyboardAwareScrollView
      bottomOffset={spacing[2]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + spacing[4] },
      ]}
    >
      <SheetHeader
        title={existing ? "Modifier la catégorie" : "Nouvelle catégorie"}
        confirmLabel={existing ? "Enregistrer" : "Créer la catégorie"}
        ready={name.trim().length > 0}
        onConfirm={save}
      />

      <View style={styles.preview}>
        <CategoryTile color={color} icon={icon} />
        <View
          style={[
            styles.pill,
            {
              backgroundColor: withAlpha(
                accent,
                scheme === "dark" ? 0.22 : 0.14,
              ),
            },
          ]}
        >
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <ThemedText
            variant="subheadline"
            numberOfLines={1}
            style={[styles.pillText, { color: accent }]}
          >
            {preview}
          </ThemedText>
        </View>
        <ThemedText variant="footnote" tone="muted" style={styles.center}>
          Les catégories colorent vos événements et vos tâches.
        </ThemedText>
      </View>

      <TextField
        label="Nom"
        placeholder="Ex. : Formation"
        defaultValue={existing?.name}
        maxLength={CATEGORY_NAME_MAX}
        error={error}
        accessory={
          <ThemedText variant="caption1" tone="muted" style={styles.counter}>
            {name.length}/{CATEGORY_NAME_MAX}
          </ThemedText>
        }
        onChangeText={(value) => {
          setName(value);
          setError(null);
        }}
      />

      <View style={styles.block}>
        <ThemedText variant="subheadline" style={styles.label}>
          Couleur
        </ThemedText>
        <View style={styles.swatches}>
          {categoryColors.map((key) => {
            const selected = key === color;
            const swatch = colors.system[key];
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={colorNames[key]}
                accessibilityState={{ selected }}
                hitSlop={4}
                onPress={() => {
                  setColor(key);
                  Haptics.selectionAsync();
                }}
                style={[
                  styles.ring,
                  { borderColor: selected ? swatch : "transparent" },
                ]}
              >
                <View style={[styles.swatch, { backgroundColor: swatch }]} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.block}>
        <ThemedText variant="subheadline" style={styles.label}>
          Icône
        </ThemedText>
        <View style={styles.icons}>
          {categoryIconOrder.map((key) => {
            const selected = key === icon;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={categoryIcons[key].label}
                accessibilityState={{ selected }}
                onPress={() => {
                  setIcon(key);
                  Haptics.selectionAsync();
                }}
                style={[
                  styles.iconTile,
                  {
                    backgroundColor: groupedFill[scheme],
                    borderColor: selected ? accent : "transparent",
                  },
                ]}
              >
                <SymbolView
                  name={categoryIcons[key].glyph}
                  size={18}
                  tintColor={selected ? accent : colors.mutedForeground}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <TextField
        label="Description"
        placeholder="À quoi sert cette catégorie ?"
        defaultValue={existing?.description}
        maxLength={CATEGORY_DESCRIPTION_MAX}
        multiline
        onChangeText={setDescription}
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
  preview: {
    alignItems: "center",
    gap: spacing[3],
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    maxWidth: "80%",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: radius.full,
  },
  pillText: {
    fontWeight: "600",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  center: {
    textAlign: "center",
  },
  counter: {
    fontVariant: ["tabular-nums"],
  },
  block: {
    gap: spacing[2],
  },
  label: {
    fontWeight: "500",
  },
  swatches: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing[2],
  },
  ring: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 19,
  },
  icons: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  iconTile: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
});
