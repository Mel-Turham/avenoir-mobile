import { router } from "expo-router";
import { StyleSheet } from "react-native";

import { Button } from "@/shared/components/atoms/button";
import { ThemedText } from "@/shared/components/atoms/themed-text";

import { AuthScreen } from "../components/auth-screen";
import { FooterPrompt } from "../components/footer-prompt";
import { StatusIcon } from "../components/status-icon";
import { StatusMessage } from "../components/status-message";

export function VerifyEmailView() {
  return (
    <AuthScreen
      centered
      footer={
        <>
          <Button
            title="Renvoyer l’email de confirmation"
            variant="secondary"
          />
          <FooterPrompt
            action="Retour à la connexion"
            onPress={() => router.dismissTo("/sign-in")}
          />
        </>
      }
    >
      <StatusMessage
        icon={<StatusIcon icon={{ ios: "envelope", android: "mail" }} />}
        title="Vérifiez votre email"
      >
        Nous avons envoyé un lien d’activation à{" "}
        <ThemedText style={styles.strong}>lea.martin@exemple.com</ThemedText>
        {"\n"}Pensez à vérifier vos courriers indésirables.
      </StatusMessage>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  strong: {
    fontWeight: "500",
  },
});
