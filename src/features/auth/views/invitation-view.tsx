import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { Button } from "@/shared/components/atoms/button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { AuthScreen } from "../components/auth-screen";
import { StatusIcon } from "../components/status-icon";
import { StatusMessage } from "../components/status-message";
import { TextAction } from "../components/text-action";

export function InvitationView() {
  const { colors } = useTheme();

  return (
    <AuthScreen
      centered
      footer={
        <>
          <Button
            title="Se connecter pour rejoindre"
            onPress={() => router.replace("/sign-in")}
          />
          <TextAction
            title="Refuser l’invitation"
            onPress={() => router.replace("/sign-in")}
          />
        </>
      }
    >
      <StatusMessage
        icon={<StatusIcon icon={{ ios: "envelope", android: "mail" }} />}
        title="Rejoindre Studio Nord"
      >
        <ThemedText style={styles.strong}>Sarah Kone</ThemedText> vous invite en
        tant que membre. L’invitation a été envoyée à{" "}
        <ThemedText style={styles.strong}>vous@exemple.com</ThemedText>.
      </StatusMessage>
      <View
        style={[styles.workspace, { backgroundColor: colors.system.indigo }]}
      >
        <ThemedText
          variant="title2"
          style={[styles.initials, { color: colors.primaryForeground }]}
        >
          SN
        </ThemedText>
      </View>
      <View style={[styles.message, { backgroundColor: colors.muted }]}>
        <ThemedText variant="subheadline" tone="muted">
          « Ravie de t’accueillir dans l’équipe ! »
        </ThemedText>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  strong: {
    fontWeight: "500",
  },
  workspace: {
    width: 64,
    height: 64,
    marginTop: spacing[2],
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontWeight: "600",
  },
  message: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
});
