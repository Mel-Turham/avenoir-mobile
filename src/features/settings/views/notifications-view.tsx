import { SelectMenu } from "@/shared/components/molecules/select-menu";

import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
  SettingsSwitch,
} from "../components/settings-parts";
import { formatReminder, reminderOptions } from "../helpers/format";
import { sectionMeta } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";

export function NotificationsView() {
  const { settings, updateSettings } = useSettings();
  const meta = sectionMeta.notifications;

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <SettingsGroup>
        <SettingsRow
          title="Rappel par défaut"
          subtitle="Ajouté automatiquement aux nouveaux événements."
        >
          <SelectMenu
            accessibilityLabel="Rappel par défaut"
            value={String(settings.reminderMinutes)}
            options={reminderOptions.map((minutes) => ({
              value: String(minutes),
              label: formatReminder(minutes),
            }))}
            onChange={(value) =>
              updateSettings({ reminderMinutes: Number(value) })
            }
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup>
        <SettingsRow
          title="Résumé quotidien par email"
          subtitle="Votre agenda du jour, chaque matin."
        >
          <SettingsSwitch
            value={settings.notifyEmail}
            onChange={(notifyEmail) => updateSettings({ notifyEmail })}
          />
        </SettingsRow>
        <SettingsRow
          title="Notifications sur l’appareil"
          subtitle="Une alerte au moment du rappel."
        >
          <SettingsSwitch
            value={settings.notifyPush}
            onChange={(notifyPush) => updateSettings({ notifyPush })}
          />
        </SettingsRow>
      </SettingsGroup>
    </SettingsScreen>
  );
}
