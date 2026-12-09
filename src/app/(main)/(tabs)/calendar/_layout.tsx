import { Stack } from "expo-router";

import { TabStack } from "@/shared/navigation/tab-stack";

export default function CalendarLayout() {
  return (
    <TabStack>
      <Stack.Screen name="index" options={{ title: "Calendrier" }} />
    </TabStack>
  );
}
