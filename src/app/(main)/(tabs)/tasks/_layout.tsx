import { Stack } from "expo-router";

import { useSheetOptions } from "@/shared/navigation/sheet-options";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";

export const unstable_settings = { initialRouteName: "index" };

export default function TasksLayout() {
  const sheet = useSheetOptions();

  return (
    <TabStack name="tasks" sheets={tabSheets.tasks}>
      <Stack.Screen
        name="index"
        options={{ title: "Tâches", animation: "none" }}
      />
      <Stack.Screen name="[id]" options={sheet()} />
      <Stack.Screen name="new" options={sheet()} />
      <Stack.Screen name="new-board" options={sheet()} />
    </TabStack>
  );
}
