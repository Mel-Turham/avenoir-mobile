import { StyleSheet, View } from "react-native";

import type { ThemeMode } from "@/shared/theme";

const tones = {
  light: { page: "#F2F2F7", bar: "#FFFFFF", line: "#E5E5EA" },
  dark: { page: "#1C1C1E", bar: "#2C2C2E", line: "#3A3A3C" },
};

function Half({ tone, accent }: { tone: "light" | "dark"; accent: string }) {
  const palette = tones[tone];
  return (
    <View style={[styles.half, { backgroundColor: palette.page }]}>
      <View style={[styles.line, { backgroundColor: palette.line }]} />
      <View style={[styles.block, { backgroundColor: palette.bar }]} />
      <View style={[styles.block, { backgroundColor: palette.bar }]} />
      <View style={[styles.pill, { backgroundColor: accent }]} />
    </View>
  );
}

export function ThemePreview({
  mode,
  accent,
}: {
  mode: ThemeMode;
  accent: string;
}) {
  return (
    <View style={styles.frame}>
      {mode === "system" ? (
        <>
          <Half tone="light" accent={accent} />
          <Half tone="dark" accent="transparent" />
        </>
      ) : (
        <Half tone={mode} accent={accent} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flexDirection: "row",
    height: 92,
    borderRadius: 12,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  half: {
    flex: 1,
    gap: 6,
    padding: 8,
  },
  line: {
    height: 6,
    width: "60%",
    borderRadius: 3,
  },
  block: {
    height: 14,
    borderRadius: 4,
  },
  pill: {
    marginTop: "auto",
    height: 6,
    width: 24,
    borderRadius: 3,
  },
});
