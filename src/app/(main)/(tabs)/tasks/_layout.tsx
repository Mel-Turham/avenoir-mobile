import { Stack } from "expo-router";

import { taskSurfaces } from "@/features/tasks";
import { useTheme } from "@/shared/hooks/use-theme";
import { TabStack } from "@/shared/navigation/tab-stack";

export default function TasksLayout() {
  const { scheme } = useTheme();
  const sheet = {
    headerShown: false,
    presentation: "formSheet",
    sheetAllowedDetents: "fitToContents",
    sheetGrabberVisible: true,
    sheetCornerRadius: 34,
    contentStyle: { backgroundColor: taskSurfaces[scheme].sheet },
  } as const;

  return (
    <TabStack name="tasks" sheets={["[id]", "new", "new-board"]}>
      <Stack.Screen name="index" options={{ title: "Tâches" }} />
      <Stack.Screen name="[id]" options={sheet} />
      <Stack.Screen name="new" options={sheet} />
      <Stack.Screen name="new-board" options={sheet} />
    </TabStack>
  );
}
