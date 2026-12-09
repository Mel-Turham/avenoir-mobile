import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";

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
    timer.current = setTimeout(() => router.replace("/home"), signInDelay);
  }

  return { loading, signIn };
}
