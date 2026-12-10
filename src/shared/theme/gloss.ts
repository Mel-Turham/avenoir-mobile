import type { TextStyle, ViewStyle } from "react-native";

const fill = {
  light: {
    backgroundImage:
      "linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.10) 100%)",
    boxShadow:
      "inset 0 1px 0 rgba(255,255,255,0.45), inset 0 0 0 0.5px rgba(255,255,255,0.22), 0 0 0 0.5px rgba(0,0,0,0.06)",
  },
  dark: {
    backgroundImage:
      "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.18) 100%)",
    boxShadow:
      "inset 0 1px 0 rgba(255,255,255,0.30), inset 0 0 0 0.5px rgba(255,255,255,0.16)",
  },
} satisfies Record<"light" | "dark", ViewStyle>;

export const gloss = (scheme: "light" | "dark"): ViewStyle => fill[scheme];

export const glossText: TextStyle = {
  textShadowColor: "rgba(0,0,0,0.18)",
  textShadowOffset: { width: 0, height: 0.5 },
  textShadowRadius: 1,
};
