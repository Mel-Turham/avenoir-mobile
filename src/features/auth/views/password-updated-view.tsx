import { router } from "expo-router";

import { Button } from "@/shared/components/atoms/button";

import { AuthScreen } from "../components/auth-screen";
import { StatusIcon } from "../components/status-icon";
import { StatusMessage } from "../components/status-message";

export function PasswordUpdatedView() {
  return (
    <AuthScreen
      centered
      footer={
        <Button
          title="Se connecter"
          onPress={() => router.dismissTo("/sign-in")}
        />
      }
    >
      <StatusMessage
        icon={<StatusIcon icon={{ ios: "checkmark", android: "check" }} />}
        title="Mot de passe modifié"
      >
        Votre mot de passe a été mis à jour. Vous pouvez maintenant vous
        connecter.
      </StatusMessage>
    </AuthScreen>
  );
}
