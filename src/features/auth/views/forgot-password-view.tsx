import { router } from "expo-router";

import { Button } from "@/shared/components/atoms/button";
import { TextField } from "@/shared/components/molecules/text-field";
import { AuthHeader } from "../components/auth-header";
import { AuthScreen } from "../components/auth-screen";
import { FooterPrompt } from "../components/footer-prompt";

export function ForgotPasswordView() {
  return (
    <AuthScreen
      back
      footer={
        <FooterPrompt
          action="Retour à la connexion"
          onPress={() => router.dismissTo("/sign-in")}
        />
      }
    >
      <AuthHeader
        logo
        title="Mot de passe oublié ?"
        description="Recevez un code pour réinitialiser votre mot de passe."
      />
      <TextField
        label="Adresse email"
        placeholder="vous@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Button
        title="Envoyer le code de réinitialisation"
        onPress={() => router.push("/verify-code")}
      />
    </AuthScreen>
  );
}
