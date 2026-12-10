import { Stack } from "expo-router";

import { TabStack } from "@/shared/navigation/tab-stack";

export default function SettingsLayout() {
  return (
    <TabStack>
      <Stack.Screen name="index" />
      <Stack.Screen name="[section]" />
    </TabStack>
  );
}
