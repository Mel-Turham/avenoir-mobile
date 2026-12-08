import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BlankStack } from "react-native-screen-transitions/expo-router";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <BlankStack>
        <BlankStack.Screen name="(onboarding)" />
      </BlankStack>
    </SafeAreaProvider>
  );
}
