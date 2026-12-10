import { router } from "expo-router";

import { Button } from "@/shared/components/atoms/button";
import { TextField } from "@/shared/components/molecules/text-field";
import { AuthHeader } from "../components/auth-header";
import { AuthScreen } from "../components/auth-screen";
import { FooterPrompt } from "../components/footer-prompt";
import { GoogleButton } from "../components/google-button";
import { LegalText } from "../components/legal-text";
import { OrDivider } from "../components/or-divider";
import { TextAction } from "../components/text-action";
import { useSimulatedSignIn } from "../helpers/use-simulated-sign-in";

export function SignInView() {
  const { loading, signIn } = useSimulatedSignIn();

  return (
    <AuthScreen
      footer={
        <FooterPrompt
          question="Vous n’avez pas encore de compte ?"
          action="Créer un compte"
          onPress={() => router.replace("/sign-up")}
        />
      }
    >
      <AuthHeader
        logo
        title="Connectez-vous à Avenoir"
        description="Connectez-vous pour retrouver vos tâches."
      />
      <GoogleButton onPress={() => router.push("/google-callback")} />
      <OrDivider />
      <TextField
        label="Adresse email"
        placeholder="vous@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
      />
      <TextField
        label="Mot de passe"
        secure
        placeholder="Votre mot de passe"
        autoComplete="current-password"
        returnKeyType="go"
        accessory={
          <TextAction
            compact
            tone="primary"
            title="Mot de passe oublié ?"
            onPress={() => router.push("/forgot-password")}
          />
        }
      />
      <Button title="Se connecter" loading={loading} onPress={signIn} />
      <LegalText
        centered
        prefix="En continuant, vous acceptez nos "
        joiner=" et notre "
      />
    </AuthScreen>
  );
}
