import { Stack } from "expo-router";

import { useTheme } from "@/shared/hooks/use-theme";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";
import { surfaces } from "@/shared/theme";

export default function CalendarLayout() {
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
    <TabStack name="calendar" sheets={tabSheets.calendar}>
      <Stack.Screen name="index" options={{ title: "Calendrier" }} />
      <Stack.Screen name="[id]" options={sheet} />
      <Stack.Screen name="new" options={sheet} />
      <Stack.Screen name="task/[id]" options={sheet} />
    </TabStack>
  );
}
