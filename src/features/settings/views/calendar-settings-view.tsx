import { StyleSheet, View } from "react-native";

import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { spacing } from "@/shared/theme";

import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
  SettingsSwitch,
} from "../components/settings-parts";
import {
  dayStartOptions,
  durationOptions,
  formatDuration,
  formatHour,
  viewLabels,
} from "../helpers/format";
import { sectionMeta } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";
import type { CalendarView } from "../types";

export function CalendarSettingsView() {
  const { settings, updateSettings } = useSettings();
  const meta = sectionMeta.calendar;

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <SettingsGroup>
        <View style={styles.stacked}>
          <SettingsRow
            title="Vue par défaut"
            subtitle="Vue ouverte en arrivant sur le calendrier."
          />
          <View style={styles.control}>
            <SegmentedControl
              value={settings.defaultView}
              onChange={(defaultView) => updateSettings({ defaultView })}
              options={(Object.keys(viewLabels) as CalendarView[]).map(
                (view) => ({ value: view, label: viewLabels[view] }),
              )}
            />
          </View>
        </View>
        <SettingsRow
          title="Début de journée"
          subtitle="Heure affichée en haut de la grille au chargement."
        >
          <SelectMenu
            accessibilityLabel="Début de journée"
            value={String(settings.dayStartHour)}
            options={dayStartOptions.map((hour) => ({
              value: String(hour),
              label: formatHour(hour),
            }))}
            onChange={(value) =>
              updateSettings({ dayStartHour: Number(value) })
            }
          />
        </SettingsRow>
        <SettingsRow
          title="Durée par défaut"
          subtitle="Durée d’un nouvel événement créé depuis un créneau."
        >
          <SelectMenu
            accessibilityLabel="Durée par défaut"
            value={String(settings.defaultEventMinutes)}
            options={durationOptions.map((minutes) => ({
              value: String(minutes),
              label: formatDuration(minutes),
            }))}
            onChange={(value) =>
              updateSettings({ defaultEventMinutes: Number(value) })
            }
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup>
        <SettingsRow
          title="Afficher les week-ends"
          subtitle="Masque les jours de week-end dans la vue semaine."
        >
          <SettingsSwitch
            value={settings.showWeekends}
            onChange={(showWeekends) => updateSettings({ showWeekends })}
          />
        </SettingsRow>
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
});
