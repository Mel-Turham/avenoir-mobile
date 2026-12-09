import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
} from "../components/settings-parts";
import { weekdays } from "../helpers/format";
import { sectionMeta } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";

export function RegionView() {
  const { colors, scheme } = useTheme();
  const { settings, updateSettings } = useSettings();
  const meta = sectionMeta.region;
  const ordered =
    settings.weekStartsOn === 1
      ? weekdays
      : [weekdays[weekdays.length - 1], ...weekdays.slice(0, -1)];

  function toggleDay(day: number) {
    const has = settings.weekendDays.includes(day);
    updateSettings({
      weekendDays: has
        ? settings.weekendDays.filter((item) => item !== day)
        : [...settings.weekendDays, day],
    });
    Haptics.selectionAsync();
  }

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <SettingsGroup>
        <SettingsRow
          title="Premier jour de la semaine"
          subtitle="Dans les calendriers et les sélecteurs de date."
        >
          <SelectMenu
            accessibilityLabel="Premier jour de la semaine"
            value={String(settings.weekStartsOn)}
            options={[
              { value: "1", label: "Lundi" },
              { value: "0", label: "Dimanche" },
            ]}
            onChange={(value) =>
              updateSettings({ weekStartsOn: value === "0" ? 0 : 1 })
            }
          />
        </SettingsRow>
        <View style={styles.stacked}>
          <SettingsRow
            title="Jours de week-end"
            subtitle="Jours non travaillés, grisés dans le calendrier."
          />
          <View style={styles.days}>
            {ordered.map((day) => {
              const selected = settings.weekendDays.includes(day.value);
              return (
                <Pressable
                  key={day.value}
                  accessibilityRole="checkbox"
                  accessibilityLabel={day.label}
                  accessibilityState={{ checked: selected }}
                  onPress={() => toggleDay(day.value)}
                  style={[
                    styles.day,
                    {
                      backgroundColor: selected
                        ? colors.primary
                        : groupedFill[scheme],
                    },
                  ]}
                >
                  <ThemedText
                    variant="footnote"
                    style={[
                      styles.dayLabel,
                      selected && { color: colors.primaryForeground },
                    ]}
                  >
                    {day.short}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={styles.stacked}>
          <SettingsRow
            title="Format de l’heure"
            subtitle="Horloge sur 24 heures ou 12 heures."
          />
          <View style={styles.control}>
            <SegmentedControl
              value={settings.timeFormat}
              onChange={(timeFormat) => updateSettings({ timeFormat })}
              options={[
                { value: "24h", label: "24 h · 14:30" },
                { value: "12h", label: "12 h · 2:30 PM" },
              ]}
            />
          </View>
        </View>
      </SettingsGroup>
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  stacked: {
    paddingBottom: spacing[3],
  },
  control: {
    paddingHorizontal: spacing[3],
  },
  days: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing[3],
  },
  day: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dayLabel: {
    fontWeight: "600",
  },
});
