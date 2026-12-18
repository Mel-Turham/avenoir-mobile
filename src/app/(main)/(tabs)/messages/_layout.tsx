import { Stack } from "expo-router";

import { useWorkspace } from "@/features/workspace";
import { useTheme } from "@/shared/hooks/use-theme";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";
import { surfaces } from "@/shared/theme";

export default function MessagesLayout() {
  const { workspace } = useWorkspace();
  const { scheme } = useTheme();

  return (
    <TabStack name="messages" sheets={tabSheets.messages}>
      <Stack.Screen
        name="index"
        options={{
          title: workspace.kind === "personal" ? "E-mails" : "Messages",
        }}
      />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="info/[id]" />
      <Stack.Screen name="person/[id]" />
      <Stack.Screen name="mail/[id]" />
      <Stack.Screen
        name="mail/compose"
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: [0.92],
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: surfaces[scheme].sheet },
        }}
      />
      <Stack.Screen
        name="mail/attachment"
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: "fitToContents",
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: surfaces[scheme].sheet },
        }}
      />
      <Stack.Screen
        name="new"
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: [0.92],
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: surfaces[scheme].sheet },
        }}
      />
      <Stack.Screen
        name="edit/[id]"
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: [0.92],
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: surfaces[scheme].sheet },
        }}
      />
      <Stack.Screen
        name="add/[id]"
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: [0.92],
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: surfaces[scheme].sheet },
        }}
      />
    </TabStack>
  );
}
