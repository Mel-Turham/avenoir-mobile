import { BlurView } from "expo-blur";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { FragmentCard } from "./fragment-card";

type Agenda = {
  time: string;
  title: string;
  detail: string;
  color: string;
};

function NoiseChip({ label, dot }: { label: string; dot: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.chip, { backgroundColor: colors.muted }]}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <ThemedText variant="caption1" tone="muted">
        {label}
      </ThemedText>
    </View>
  );
}

function AgendaRow({ item }: { item: Agenda }) {
  return (
    <View style={styles.row}>
      <ThemedText variant="footnote" tone="muted" style={styles.time}>
        {item.time}
      </ThemedText>
      <View style={[styles.bar, { backgroundColor: item.color }]} />
      <View style={styles.rowText}>
        <ThemedText variant="subheadline" style={styles.strong}>
          {item.title}
        </ThemedText>
        <ThemedText variant="footnote" tone="muted">
          {item.detail}
        </ThemedText>
      </View>
    </View>
  );
}

export function TodayFragment() {
  const { colors, scheme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.noise}>
        <View style={[styles.noiseRow, { transform: [{ rotate: "-3deg" }] }]}>
          <NoiseChip label="14 messages non lus" dot={colors.system.red} />
          <NoiseChip label="Réunion déplacée à 15 h" dot={colors.system.gray} />
        </View>
        <View style={[styles.noiseRow, styles.noiseEnd]}>
          <NoiseChip label="Relance devis" dot={colors.system.orange} />
        </View>
        <BlurView
          intensity={18}
          tint={scheme}
          blurMethod="dimezisBlurViewSdk31Plus"
          style={StyleSheet.absoluteFill}
        />
      </View>

      <FragmentCard>
        <View style={styles.header}>
          <ThemedText variant="title3">Aujourd’hui</ThemedText>
          <ThemedText variant="footnote" tone="muted">
            ven. 5 déc.
          </ThemedText>
        </View>

        <View style={styles.list}>
          <AgendaRow
            item={{
              time: "09:00",
              title: "Point produit",
              detail: "Salle Lumière · 30 min",
              color: colors.system.purple,
            }}
          />

          <View style={styles.row}>
            <ThemedText variant="footnote" tone="muted" style={styles.time}>
              10:00
            </ThemedText>
            <View
              style={[
                styles.focus,
                {
                  backgroundColor: withAlpha(colors.primary, colors.tint),
                  borderColor: withAlpha(colors.primary, 0.35),
                },
              ]}
            >
              <View style={styles.rowText}>
                <ThemedText
                  variant="subheadline"
                  style={[styles.strong, { color: colors.systemText.blue }]}
                >
                  Concentration
                </ThemedText>
                <ThemedText
                  variant="footnote"
                  style={{ color: colors.systemText.blue }}
                >
                  Notifications en pause · 2 h
                </ThemedText>
              </View>
              <SymbolView
                name={{ ios: "moon.fill", android: "dark_mode" }}
                size={16}
                tintColor={colors.primary}
              />
            </View>
          </View>

          <AgendaRow
            item={{
              time: "14:30",
              title: "Revue de sprint",
              detail: "Visio · 45 min",
              color: colors.system.green,
            }}
          />
        </View>
      </FragmentCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[3],
  },
  noise: {
    gap: spacing[3],
    paddingVertical: spacing[2],
    overflow: "hidden",
    opacity: 0.7,
  },
  noiseRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  noiseEnd: {
    justifyContent: "flex-end",
    paddingRight: spacing[4],
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: spacing[4],
  },
  list: {
    gap: spacing[4],
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  time: {
    width: 44,
    paddingTop: 1,
  },
  bar: {
    width: 3,
    alignSelf: "stretch",
    borderRadius: radius.full,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  strong: {
    fontWeight: "600",
  },
  focus: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    borderWidth: 1,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
});
