import { useSegments } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";

import { useWorkspace } from "@/features/workspace";
import { useTheme } from "@/shared/hooks/use-theme";
import { useSnackbarInset } from "@/shared/utils/snackbar";

const tabBarClearance = 64;

function Tabs() {
  const { colors } = useTheme();
  const { workspace } = useWorkspace();
  const personal = workspace.kind === "personal";
  const segments = useSegments() as string[];
  const inConversation =
    segments.includes("messages") && segments.at(-1) === "[id]";
  useSnackbarInset(inConversation ? 0 : tabBarClearance);

  return (
    <NativeTabs tintColor={colors.primary} hidden={inConversation}>
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon
          sf={{ default: "square.grid.2x2", selected: "square.grid.2x2.fill" }}
          md="dashboard"
        />
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tasks">
        <NativeTabs.Trigger.Icon sf="checklist" md="checklist" />
        <NativeTabs.Trigger.Label>Tâches</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calendar">
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
        <NativeTabs.Trigger.Label>Calendrier</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="messages">
        <NativeTabs.Trigger.Icon
          sf={
            personal
              ? { default: "envelope", selected: "envelope.fill" }
              : { default: "ellipsis.bubble", selected: "ellipsis.bubble.fill" }
          }
          md={personal ? "mail" : "chat"}
        />
        <NativeTabs.Trigger.Label>
          {personal ? "E-mails" : "Messages"}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge>
          {personal ? "2" : "3"}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon
          sf={{ default: "gearshape", selected: "gearshape.fill" }}
          md="settings"
        />
        <NativeTabs.Trigger.Label>Réglages</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

export default function TabsLayout() {
  return <Tabs />;
}
