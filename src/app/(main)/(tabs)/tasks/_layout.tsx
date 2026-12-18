import { Stack } from "expo-router";

import { useSheetOptions } from "@/shared/navigation/sheet-options";
import { TabStack } from "@/shared/navigation/tab-stack";

export const unstable_settings = { anchor: "index" };

export default function TasksLayout() {
  const sheet = useSheetOptions();

  return (
    <TabStack>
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
