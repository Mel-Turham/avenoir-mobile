import { router } from "expo-router";

import { AuthScreen } from "../components/auth-screen";
import { FooterPrompt } from "../components/footer-prompt";
import { StatusIcon } from "../components/status-icon";
import { StatusMessage } from "../components/status-message";

export function EmailSentView() {
  return (
    <AuthScreen
      centered
      footer={
        <FooterPrompt
          action="Retour à la connexion"
          onPress={() => router.dismissTo("/sign-in")}
        />
      }
    >
      <StatusMessage
        icon={<StatusIcon icon={{ ios: "envelope", android: "mail" }} />}
        title="Vérifiez votre boîte email"
      >
        Si un compte correspond à cette adresse, un lien de réinitialisation
        vous a été envoyé. Il est à usage unique et expire après un délai
        limité.
      </StatusMessage>
    </AuthScreen>
  );
}
