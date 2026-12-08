import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Transition from "react-native-screen-transitions";
import { BlankStack } from "react-native-screen-transitions/expo-router";

import { fadeThrough } from "@/shared/navigation/transitions";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <BlankStack>
        <BlankStack.Screen name="(onboarding)" />
        <BlankStack.Screen name="(app)" options={fadeThrough} />
        <BlankStack.Screen
          name="(auth)"
          options={Transition.Presets.SlideFromBottom()}
        />
      </BlankStack>
    </SafeAreaProvider>
  );
}
