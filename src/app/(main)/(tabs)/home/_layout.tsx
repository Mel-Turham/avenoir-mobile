import { Stack } from "expo-router";

import { taskSurfaces } from "@/features/tasks";
import { useTheme } from "@/shared/hooks/use-theme";
import { TabStack } from "@/shared/navigation/tab-stack";

export default function HomeLayout() {
  const { scheme } = useTheme();

  return (
    <TabStack name="home" sheets={["create"]}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="create"
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: "fitToContents",
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: taskSurfaces[scheme].sheet },
        }}
      />
    </TabStack>
  );
}
