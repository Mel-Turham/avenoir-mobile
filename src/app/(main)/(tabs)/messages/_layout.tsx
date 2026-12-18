import { Stack } from "expo-router";

import { useWorkspace } from "@/features/workspace";
import { useSheetOptions } from "@/shared/navigation/sheet-options";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";

export const unstable_settings = { initialRouteName: "index" };

export default function MessagesLayout() {
  const { workspace } = useWorkspace();
  const sheet = useSheetOptions();

  return (
    <TabStack name="messages" sheets={tabSheets.messages}>
      <Stack.Screen
        name="index"
        options={{
          title: workspace.kind === "personal" ? "E-mails" : "Messages",
          animation: "none",
        }}
      />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="info/[id]" />
      <Stack.Screen name="person/[id]" />
      <Stack.Screen name="mail/[id]" />
      <Stack.Screen name="mail/compose" options={sheet([0.92])} />
      <Stack.Screen name="mail/attachment" options={sheet()} />
      <Stack.Screen name="new" options={sheet([0.92])} />
      <Stack.Screen name="edit/[id]" options={sheet([0.92])} />
      <Stack.Screen name="add/[id]" options={sheet([0.92])} />
    </TabStack>
  );
}
