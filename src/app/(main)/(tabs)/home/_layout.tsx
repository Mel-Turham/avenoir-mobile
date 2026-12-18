import { Stack } from "expo-router";

import { useSheetOptions } from "@/shared/navigation/sheet-options";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";

export const unstable_settings = { initialRouteName: "index" };

export default function HomeLayout() {
  const sheet = useSheetOptions();

  return (
    <TabStack name="home" sheets={tabSheets.home}>
      <Stack.Screen name="index" options={{ animation: "none" }} />
      <Stack.Screen name="categories" />
      <Stack.Screen name="activity" />
      <Stack.Screen name="team" />
      <Stack.Screen name="member/[id]" />
      <Stack.Screen name="invitations" />
      <Stack.Screen name="calendar" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="create" options={sheet()} />
      <Stack.Screen name="category" options={sheet([0.92])} />
      <Stack.Screen name="workspaces" options={sheet()} />
      <Stack.Screen name="new-workspace" options={sheet([0.92])} />
      <Stack.Screen name="achievements" options={sheet([0.6, 0.92])} />
      <Stack.Screen name="invite" options={sheet([0.92])} />
    </TabStack>
  );
}
