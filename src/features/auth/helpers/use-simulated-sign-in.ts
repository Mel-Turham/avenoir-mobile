import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";

import { snackbar } from "@/shared/utils/snackbar";

export const signInDelay = 1200;

export function useSimulatedSignIn() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function signIn() {
    if (loading) {
      return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      router.replace("/home");
      snackbar.success({
        title: "Connexion réussie",
        description: "Bon retour sur Avenoir, ta semaine t'attend.",
      });
    }, signInDelay);
  }

  return { loading, signIn };
}
