import { Stack } from "expo-router";

import { taskSurfaces } from "@/features/tasks";
import { useTheme } from "@/shared/hooks/use-theme";
import { TabStack } from "@/shared/navigation/tab-stack";

export default function CalendarLayout() {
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
    <TabStack name="calendar" sheets={["[id]", "new", "task/[id]"]}>
      <Stack.Screen name="index" options={{ title: "Calendrier" }} />
      <Stack.Screen name="[id]" options={sheet} />
      <Stack.Screen name="new" options={sheet} />
      <Stack.Screen name="task/[id]" options={sheet} />
    </TabStack>
  );
}
