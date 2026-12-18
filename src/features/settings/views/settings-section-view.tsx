import { useLocalSearchParams } from "expo-router";

import { isSection } from "../helpers/sections";
import type { SettingsSection } from "../types";
import { AppearanceView } from "./appearance-view";
import { CalendarSettingsView } from "./calendar-settings-view";
import { IntegrationsView } from "./integrations-view";
import { NotificationsView } from "./notifications-view";
import { ProfileView } from "./profile-view";
import { RegionView } from "./region-view";
import { SecurityView } from "./security-view";
import { SkeletonPlaygroundView } from "./skeleton-playground-view";
import { SnackbarPlaygroundView } from "./snackbar-playground-view";
import { WorkspaceView } from "./workspace-view";

const views: Record<SettingsSection, () => React.JSX.Element> = {
  profile: ProfileView,
  security: SecurityView,
  workspace: WorkspaceView,
  appearance: AppearanceView,
  calendar: CalendarSettingsView,
  region: RegionView,
  notifications: NotificationsView,
  integrations: IntegrationsView,
  snackbar: SnackbarPlaygroundView,
  skeleton: SkeletonPlaygroundView,
};

export function SettingsSectionView() {
  const { section } = useLocalSearchParams<{ section: string }>();
  if (!section || !isSection(section)) return null;
  const View = views[section];
  return <View />;
}
