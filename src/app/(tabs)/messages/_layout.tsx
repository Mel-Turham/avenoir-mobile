import { Stack } from "expo-router";

import { TabStack } from "@/shared/navigation/tab-stack";

export default function MessagesLayout() {
  return (
    <TabStack>
      <Stack.Screen name="index" options={{ title: "Messages" }} />
    </TabStack>
  );
}
