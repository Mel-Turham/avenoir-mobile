import { Stack } from "expo-router";

import { EventsProvider } from "@/features/calendar";
import { SettingsProvider } from "@/features/settings";
import { TasksProvider } from "@/features/tasks";
import { WorkspaceProvider } from "@/features/workspace";
import { useLargeTitleOptions } from "@/shared/navigation/tab-stack";

function MainStack() {
  const options = useLargeTitleOptions();

  return (
    <Stack screenOptions={options}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="settings/index" />
      <Stack.Screen name="settings/[section]" />
    </Stack>
  );
}

export default function MainLayout() {
  return (
    <SettingsProvider>
      <WorkspaceProvider>
        <TasksProvider>
          <EventsProvider>
            <MainStack />
          </EventsProvider>
        </TasksProvider>
      </WorkspaceProvider>
    </SettingsProvider>
  );
}
