import { router } from "expo-router";
import { useState } from "react";

import { Button } from "@/shared/components/atoms/button";
import { TextField } from "@/shared/components/molecules/text-field";
import { AuthHeader } from "../components/auth-header";
import { AuthScreen } from "../components/auth-screen";
import { FooterPrompt } from "../components/footer-prompt";
import { GoogleButton } from "../components/google-button";
import { OrDivider } from "../components/or-divider";
import { PasswordStrength } from "../components/password-strength";
import { TermsCheckbox } from "../components/terms-checkbox";

export function SignUpView() {
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);

  return (
    <AuthScreen
      footer={
        <FooterPrompt
          question="Vous avez déjà un compte ?"
          action="Se connecter"
          onPress={() => router.replace("/sign-in")}
        />
      }
    >
      <AuthHeader
        logo
        title="Créez votre compte Avenoir"
        description="Organisez vos tâches avec Avenoir."
      />
      <GoogleButton onPress={() => router.push("/google-callback")} />
      <OrDivider />
      <TextField
        label="Adresse email"
        placeholder="vous@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <TextField
        label="Mot de passe"
        onChangeText={setPassword}
        secure
        placeholder="Choisissez un mot de passe"
        autoComplete="new-password"
      >
        <PasswordStrength value={password} />
      </TextField>
      <TermsCheckbox checked={accepted} onChange={setAccepted} />
      <Button
        title="Créer mon compte"
        onPress={() => router.push("/verify-email")}
      />
    </AuthScreen>
  );
}
