import { NativeTabs } from "expo-router/native-tabs";

import { EventsProvider } from "@/features/calendar";
import { TasksProvider } from "@/features/tasks";
import { useWorkspace, WorkspaceProvider } from "@/features/workspace";
import { useTheme } from "@/shared/hooks/use-theme";

function Tabs() {
  const { colors } = useTheme();
  const { workspace } = useWorkspace();
  const personal = workspace.kind === "personal";

  return (
    <NativeTabs tintColor={colors.primary} minimizeBehavior="onScrollDown">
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
      <NativeTabs.Trigger name="mail" hidden={!personal}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "envelope", selected: "envelope.fill" }}
          md="mail"
        />
        <NativeTabs.Trigger.Label>E-mails</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge>2</NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="messages" hidden={personal}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "ellipsis.bubble", selected: "ellipsis.bubble.fill" }}
          md="chat"
        />
        <NativeTabs.Trigger.Label>Messages</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge>3</NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

export default function TabsLayout() {
  return (
    <WorkspaceProvider>
      <TasksProvider>
        <EventsProvider>
          <Tabs />
        </EventsProvider>
      </TasksProvider>
    </WorkspaceProvider>
  );
}
