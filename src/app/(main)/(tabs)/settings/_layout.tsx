import { Stack } from "expo-router";

import { useSheetOptions } from "@/shared/navigation/sheet-options";
import { tabSheets } from "@/shared/navigation/tab-sheets";
import { TabStack } from "@/shared/navigation/tab-stack";

export const unstable_settings = { initialRouteName: "index" };

export default function SettingsLayout() {
  const sheet = useSheetOptions();

  return (
    <TabStack name="settings" sheets={tabSheets.settings}>
      <Stack.Screen name="index" options={{ animation: "none" }} />
      <Stack.Screen name="[section]" options={{ headerLargeTitle: false }} />
      <Stack.Screen name="mail-account" options={sheet([0.92])} />
    </TabStack>
  );
}
