import { router } from "expo-router";
import { useState } from "react";

import { Button } from "@/shared/components/atoms/button";
import { TextField } from "@/shared/components/molecules/text-field";
import { AuthHeader } from "../components/auth-header";
import { AuthScreen } from "../components/auth-screen";
import { FooterPrompt } from "../components/footer-prompt";
import { PasswordStrength } from "../components/password-strength";

export function ResetPasswordView() {
  const [password, setPassword] = useState("");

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
        title="Nouveau mot de passe"
        description="Choisissez un nouveau mot de passe."
      />
      <TextField
        label="Nouveau mot de passe"
        onChangeText={setPassword}
        secure
        placeholder="Choisissez un mot de passe"
        autoComplete="new-password"
      >
        <PasswordStrength value={password} />
      </TextField>
      <TextField
        label="Confirmer le mot de passe"
        secure
        placeholder="Saisissez-le à nouveau"
        autoComplete="new-password"
      />
      <Button
        title="Réinitialiser le mot de passe"
        onPress={() => router.replace("/password-updated")}
      />
    </AuthScreen>
  );
}
