import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BlankStack } from "react-native-screen-transitions/expo-router";

import { SnackbarHost } from "@/shared/components/organisms/snackbar-host";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <StatusBar style="auto" />
          <BlankStack>
            <BlankStack.Screen name="index" />
            <BlankStack.Screen name="(onboarding)" />
            <BlankStack.Screen name="(auth)" />
            <BlankStack.Screen name="(main)" />
          </BlankStack>
          <SnackbarHost />
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
