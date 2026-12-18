import { Stack } from "expo-router";

import { useTheme } from "@/shared/hooks/use-theme";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";
import { surfaces } from "@/shared/theme";

export default function TasksLayout() {
  const { scheme } = useTheme();
  const sheet = {
    headerShown: false,
    presentation: "formSheet",
    sheetAllowedDetents: "fitToContents",
    sheetGrabberVisible: true,
    sheetCornerRadius: 34,
    contentStyle: { backgroundColor: surfaces[scheme].sheet },
  } as const;

  return (
    <TabStack name="tasks" sheets={tabSheets.tasks}>
      <Stack.Screen name="index" options={{ title: "Tâches" }} />
      <Stack.Screen name="[id]" options={sheet} />
      <Stack.Screen name="new" options={sheet} />
      <Stack.Screen name="new-board" options={sheet} />
    </TabStack>
  );
}
