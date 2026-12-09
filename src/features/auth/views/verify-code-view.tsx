import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "@/shared/components/atoms/button";
import { spacing } from "@/shared/theme";

import { AuthHeader } from "../components/auth-header";
import { AuthScreen } from "../components/auth-screen";
import { FooterPrompt } from "../components/footer-prompt";
import { OtpInput } from "../components/otp-input";
import { TextAction } from "../components/text-action";

export function VerifyCodeView() {
  const [code, setCode] = useState("");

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
        title="Vérifiez votre email"
        description="Saisissez le code à 6 chiffres reçu par email. Il expire après 10 minutes."
      />
      <OtpInput value={code} onChange={setCode} />
      <View style={styles.actions}>
        <Button
          title="Vérifier le code"
          onPress={() => router.push("/reset-password")}
        />
        <TextAction tone="muted" title="Renvoyer le code" />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: spacing[4],
    marginTop: spacing[5],
  },
});
