import { useSyncExternalStore } from "react";
import { Appearance } from "react-native";

import type { SystemColor } from "./colors";

export type ThemeMode = "system" | "light" | "dark";

export type AccentColor = Extract<
  SystemColor,
  "blue" | "purple" | "pink" | "orange" | "green" | "cyan"
>;

export type AppearanceState = {
  theme: ThemeMode;
  accentColor: AccentColor;
};

let state: AppearanceState = { theme: "system", accentColor: "blue" };
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setAppearance(patch: Partial<AppearanceState>) {
  state = { ...state, ...patch };
  if (patch.theme) {
    Appearance.setColorScheme(
      patch.theme === "system" ? "unspecified" : patch.theme,
    );
  }
  for (const listener of listeners) listener();
}

export function useAppearance() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}
