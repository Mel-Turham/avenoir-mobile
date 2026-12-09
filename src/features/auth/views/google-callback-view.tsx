import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet } from "react-native";

import { FadeArc } from "@/shared/components/atoms/fade-arc";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { AuthScreen } from "../components/auth-screen";
import { StatusIcon } from "../components/status-icon";
import { StatusMessage } from "../components/status-message";
import { googleLogo } from "../helpers/assets";
import { signInDelay } from "../helpers/use-simulated-sign-in";

export function GoogleCallbackView() {
  const { colors } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => router.replace("/home"), signInDelay * 1.5);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthScreen centered>
      <StatusMessage
        icon={
          <StatusIcon>
            <Image source={googleLogo} style={styles.logo} />
          </StatusIcon>
        }
        title="Connexion avec Google"
      >
        Nous finalisons votre connexion, un instant…
      </StatusMessage>
      <FadeArc
        color={colors.mutedForeground}
        style={styles.spinner}
        accessibilityLabel="Connexion en cours"
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 30,
    height: 30,
  },
  spinner: {
    alignSelf: "center",
    marginTop: spacing[2],
  },
});
