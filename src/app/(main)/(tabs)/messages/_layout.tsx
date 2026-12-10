import { Stack } from "expo-router";

import { useWorkspace } from "@/features/workspace";
import { TabStack } from "@/shared/navigation/tab-stack";

export default function MessagesLayout() {
  const { workspace } = useWorkspace();

  return (
    <TabStack>
      <Stack.Screen
        name="index"
        options={{
          title: workspace.kind === "personal" ? "E-mails" : "Messages",
        }}
      />
    </TabStack>
  );
}
