import { SymbolView } from "expo-symbols";
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import {
  GmailLogo,
  GoogleCalendarLogo,
  OutlookLogo,
} from "@/shared/components/atoms/brand-logos";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { fit } from "../helpers/fit";
import { useReveal } from "../helpers/use-reveal";

type Tool = {
  key: string;
  name: string;
  meta: string;
  logo: ReactElement;
  connected?: boolean;
};

// Each row further down the list recedes, so the eye lands on the first one.
const rowOpacity = [1, 0.62, 0.36, 0.18];

function useTools(): Tool[] {
  const { colors } = useTheme();

  return [
    {
      key: "google",
      name: "Google Calendar",
      meta: "Agenda",
      logo: <GoogleCalendarLogo size={28} />,
      connected: true,
    },
    {
      key: "outlook",
      name: "Outlook",
      meta: "Agenda et e-mails",
      logo: <OutlookLogo size={28} />,
    },
    {
      key: "gmail",
      name: "Gmail",
      meta: "E-mails",
      logo: <GmailLogo size={28} />,
    },
    {
      key: "icloud",
      name: "iCloud Mail",
      meta: "E-mails",
      logo: (
        <SymbolView
          name={{ ios: "icloud.fill", android: "cloud" }}
          size={26}
          tintColor={colors.system.cyan}
        />
      ),
    },
  ];
}

function ToolRow({
  tool,
  index,
  active,
  rowHeight,
}: {
  tool: Tool;
  index: number;
  active: boolean;
  rowHeight: number;
}) {
  const { colors } = useTheme();
  const revealStyle = useReveal(active, 140 + index * 70, 16);

  return (
    <Animated.View style={revealStyle}>
      <View style={{ opacity: rowOpacity[index] ?? 0 }}>
        <Surface
          radius={radius["2xl"]}
          style={[
            styles.row,
            {
              height: rowHeight,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.logo, { backgroundColor: colors.muted }]}>
            {tool.logo}
          </View>
          <View style={styles.rowText}>
            <ThemedText variant="body" style={styles.name} numberOfLines={1}>
              {tool.name}
            </ThemedText>
            <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
              {tool.meta}
            </ThemedText>
          </View>
          {tool.connected ? (
            <View style={[styles.state, { backgroundColor: colors.primary }]}>
              <SymbolView
                name={{ ios: "checkmark", android: "check" }}
                size={11}
                weight="bold"
                tintColor={colors.primaryForeground}
              />
            </View>
          ) : (
            <View
              style={[
                styles.state,
                styles.stateIdle,
                { borderColor: colors.placeholder },
              ]}
            >
              <SymbolView
                name={{ ios: "plus", android: "add" }}
                size={10}
                weight="bold"
                tintColor={colors.placeholder}
              />
            </View>
          )}
        </Surface>
      </View>
    </Animated.View>
  );
}

export function ConnectGrid({
  active,
  height,
}: {
  active: boolean;
  height: number;
}) {
  const tools = useTools();
  const gaps = spacing[3] * (tools.length - 1);
  const rowHeight = fit((height - gaps) / tools.length, 72, 104);

  return (
    <View
      style={styles.stage}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.list}>
        {tools.map((tool, index) => (
          <ToolRow
            key={tool.key}
            tool={tool}
            index={index}
            active={active}
            rowHeight={rowHeight}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: "100%",
    maxWidth: 420,
    paddingHorizontal: spacing[5],
  },
  list: {
    gap: spacing[3],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
    paddingHorizontal: spacing[4],
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
    gap: 1,
  },
  name: {
    fontWeight: "600",
  },
  state: {
    width: 20,
    height: 20,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  stateIdle: {
    borderWidth: 1.5,
  },
});
