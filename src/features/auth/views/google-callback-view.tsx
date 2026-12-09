import { Image } from "expo-image";
import { ActivityIndicator, StyleSheet } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { AuthScreen } from "../components/auth-screen";
import { StatusIcon } from "../components/status-icon";
import { StatusMessage } from "../components/status-message";
import { googleLogo } from "../helpers/assets";

export function GoogleCallbackView() {
  const { colors } = useTheme();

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
      <ActivityIndicator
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
    marginTop: spacing[2],
  },
});
