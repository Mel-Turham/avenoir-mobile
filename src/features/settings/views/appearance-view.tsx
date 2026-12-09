import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import {
  setAppearance,
  spacing,
  type ThemeMode,
  useAppearance,
} from "@/shared/theme";

import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
} from "../components/settings-parts";
import { ThemePreview } from "../components/theme-preview";
import { accentOptions, themeLabels } from "../helpers/format";
import { sectionMeta } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";

const modes: ThemeMode[] = ["system", "light", "dark"];

export function AppearanceView() {
  const { colors } = useTheme();
  const { theme } = useAppearance();
  const { settings, updateSettings } = useSettings();
  const meta = sectionMeta.appearance;

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <SettingsGroup
        label="Thème"
        footer={
          theme === "system"
            ? "Système suit les réglages de l’appareil."
            : undefined
        }
      >
        <View style={styles.themes}>
          {modes.map((mode) => {
            const selected = mode === theme;
            return (
              <Pressable
                key={mode}
                accessibilityRole="radio"
                accessibilityLabel={themeLabels[mode]}
                accessibilityState={{ selected }}
                onPress={() => {
                  setAppearance({ theme: mode });
                  Haptics.selectionAsync();
                }}
                style={styles.theme}
              >
                <View
                  style={[
                    styles.previewRing,
                    { borderColor: selected ? colors.primary : "transparent" },
                  ]}
                >
                  <ThemePreview mode={mode} accent={colors.primary} />
                </View>
                <ThemedText
                  variant="caption1"
                  style={selected ? styles.selectedLabel : undefined}
                >
                  {themeLabels[mode]}
                </ThemedText>
                <SymbolView
                  name={
                    selected
                      ? {
                          ios: "checkmark.circle.fill",
                          android: "check_circle",
                        }
                      : { ios: "circle", android: "radio_button_unchecked" }
                  }
                  size={20}
                  tintColor={selected ? colors.primary : colors.placeholder}
                />
              </Pressable>
            );
          })}
        </View>
      </SettingsGroup>
      <SettingsGroup
        label="Couleur d’accent"
        footer="Boutons, sélection et éléments actifs."
      >
        {accentOptions.map((option) => {
          const selected = option.value === settings.accentColor;
          return (
            <SettingsRow
              key={option.value}
              title={option.label}
              icon={{ ios: "circle.fill", android: "circle" }}
              iconColor={colors.system[option.value]}
              chevron={false}
              onPress={() => {
                updateSettings({ accentColor: option.value });
                Haptics.selectionAsync();
              }}
            >
              {selected ? (
                <SymbolView
                  name={{ ios: "checkmark", android: "check" }}
                  size={15}
                  weight="semibold"
                  tintColor={colors.primary}
                />
              ) : null}
            </SettingsRow>
          );
        })}
      </SettingsGroup>
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  themes: {
    flexDirection: "row",
    gap: spacing[3],
    padding: spacing[3],
  },
  theme: {
    flex: 1,
    alignItems: "center",
    gap: spacing[2],
  },
  previewRing: {
    alignSelf: "stretch",
    padding: 2,
    borderWidth: 2,
    borderRadius: 16,
    borderCurve: "continuous",
  },
  selectedLabel: {
    fontWeight: "600",
  },
});
