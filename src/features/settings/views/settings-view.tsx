import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useWorkspace } from "@/features/workspace";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { useAppearance } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
} from "../components/settings-parts";
import {
  formatReminder,
  statusLabels,
  themeLabels,
  timeFormatLabels,
  viewLabels,
} from "../helpers/format";
import { sectionGroups } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";
import type { SettingsSection } from "../types";

export function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function SettingsView() {
  const { colors } = useTheme();
  const { theme } = useAppearance();
  const { workspace } = useWorkspace();
  const { settings, profile, providers, mailAccounts } = useSettings();
  const connected =
    providers.filter((provider) => provider.connected).length +
    mailAccounts.length;

  const values: Record<SettingsSection, string | undefined> = {
    profile: undefined,
    security: profile.googleLinked ? "Google" : undefined,
    workspace: workspace.name,
    appearance: themeLabels[theme],
    calendar: viewLabels[settings.defaultView],
    region: timeFormatLabels[settings.timeFormat],
    notifications: formatReminder(settings.reminderMinutes).replace(
      " avant",
      "",
    ),
    integrations: `${connected} connectée${connected > 1 ? "s" : ""}`,
    snackbar: undefined,
    skeleton: undefined,
  };

  function open(section: SettingsSection) {
    router.push({ pathname: "/settings/[section]", params: { section } });
  }

  return (
    <SettingsScreen title="Réglages">
      <SettingsGroup>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${profile.name}, profil`}
          onPress={() => open("profile")}
          style={({ pressed }) => [
            styles.profile,
            pressed && { backgroundColor: withAlpha(colors.foreground, 0.06) },
          ]}
        >
          <View
            style={[styles.avatar, { backgroundColor: colors.system.green }]}
          >
            {profile.image ? (
              <Image source={{ uri: profile.image }} style={styles.avatar} />
            ) : (
              <Text style={styles.initials}>{initialsOf(profile.name)}</Text>
            )}
          </View>
          <View style={styles.identity}>
            <ThemedText variant="headline">{profile.name}</ThemedText>
            <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
              {profile.email} · {statusLabels[profile.status]}
            </ThemedText>
          </View>
          <SymbolView
            name={{ ios: "chevron.right", android: "chevron_right" }}
            size={12}
            weight="semibold"
            tintColor={colors.placeholder}
          />
        </Pressable>
      </SettingsGroup>
      {sectionGroups.map((group) => (
        <SettingsGroup key={group.label} label={group.label}>
          {group.sections
            .filter((section) => section.id !== "profile")
            .map((section) => (
              <SettingsRow
                key={section.id}
                title={section.label}
                icon={section.icon}
                iconStyle="tile"
                iconColor={colors.system[section.color]}
                value={values[section.id]}
                onPress={() => open(section.id)}
              />
            ))}
        </SettingsGroup>
      ))}
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  profile: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  identity: {
    flex: 1,
    gap: 2,
  },
});
