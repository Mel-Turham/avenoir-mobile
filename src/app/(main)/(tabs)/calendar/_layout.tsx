import { Stack } from "expo-router";

import { useSheetOptions } from "@/shared/navigation/sheet-options";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";

export const unstable_settings = { initialRouteName: "index" };

export default function CalendarLayout() {
  const sheet = useSheetOptions();

  return (
    <TabStack name="calendar" sheets={tabSheets.calendar}>
      <Stack.Screen
        name="index"
        options={{ title: "Calendrier", animation: "none" }}
      />
      <Stack.Screen name="[id]" options={sheet()} />
      <Stack.Screen name="new" options={sheet()} />
      <Stack.Screen name="task/[id]" options={sheet()} />
    </TabStack>
  );
}
