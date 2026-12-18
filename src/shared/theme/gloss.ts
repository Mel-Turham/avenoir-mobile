import type { TextStyle, ViewStyle } from "react-native";

const fill = {
  light: {
    backgroundImage:
      "linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.10) 100%)",
    boxShadow: "0 1px 2px rgba(0,0,0,0.12)",
  },
  dark: {
    backgroundImage:
      "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.18) 100%)",
    boxShadow: "0 1px 3px rgba(0,0,0,0.45)",
  },
} satisfies Record<"light" | "dark", ViewStyle>;

export const gloss = (scheme: "light" | "dark"): ViewStyle => fill[scheme];

export const glossText: TextStyle = {
  textShadowColor: "rgba(0,0,0,0.18)",
  textShadowOffset: { width: 0, height: 0.5 },
  textShadowRadius: 1,
};

export const rim = {
  light: { color: "#FFFFFF", lead: 0.6, tail: 0.32 },
  dark: { color: "#FFFFFF", lead: 0.45, tail: 0.24 },
} as const;
