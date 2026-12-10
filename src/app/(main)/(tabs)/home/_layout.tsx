import { Stack } from "expo-router";

import { useTheme } from "@/shared/hooks/use-theme";
import { TabStack } from "@/shared/navigation/tab-stack";
import { surfaces } from "@/shared/theme";

export default function HomeLayout() {
  const { scheme } = useTheme();

  return (
    <TabStack
      name="home"
      sheets={[
        "create",
        "category",
        "workspaces",
        "new-workspace",
        "achievements",
      ]}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="categories" />
      <Stack.Screen name="activity" />
      <Stack.Screen name="team" />
      <Stack.Screen name="member/[id]" />
      <Stack.Screen name="invitations" />
      <Stack.Screen name="calendar" />
      <Stack.Screen
        name="create"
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
        name="category"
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
        name="workspaces"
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
        name="new-workspace"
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
        name="achievements"
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: [0.6, 0.92],
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: surfaces[scheme].sheet },
        }}
      />
      <Stack.Screen
        name="invite"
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
