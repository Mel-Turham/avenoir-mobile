import { Stack } from "expo-router";

import { TabStack } from "@/shared/navigation/tab-stack";

export default function MailLayout() {
  return (
    <TabStack>
      <Stack.Screen name="index" options={{ title: "E-mails" }} />
    </TabStack>
  );
}
