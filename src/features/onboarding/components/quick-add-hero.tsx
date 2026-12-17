import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import { fit } from "../helpers/fit";
import { useReveal } from "../helpers/use-reveal";

// Cards waiting behind the composer: each one narrower, lower and fainter.
const layers = [
  { inset: spacing[5], drop: spacing[4], opacity: 0.7 },
  { inset: spacing[10], drop: spacing[8], opacity: 0.4 },
];

function StackLayer({
  inset,
  drop,
  opacity,
  active,
  delay,
}: {
  inset: number;
  drop: number;
  opacity: number;
  active: boolean;
  delay: number;
}) {
  const { colors } = useTheme();
  const revealStyle = useReveal(active, delay, -drop);

  return (
    <Animated.View
      style={[
        styles.layer,
        { left: inset, right: inset, bottom: -drop },
        revealStyle,
      ]}
    >
      <Surface
        radius={radius["4xl"]}
        style={[
          StyleSheet.absoluteFill,
          {
            opacity,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
          },
        ]}
      />
    </Animated.View>
  );
}

const details: { key: string; icon: Glyph; label: string }[] = [
  {
    key: "with",
    icon: { ios: "person.fill", android: "person" },
    label: "Avec Camille Roy",
  },
  {
    key: "place",
    icon: { ios: "mappin", android: "place" },
    label: "Le Comptoir, rue Oberkampf",
  },
  {
    key: "reminder",
    icon: { ios: "bell.fill", android: "notifications" },
    label: "Rappel 15 min avant",
  },
];

function DetailRow({ icon, label }: { icon: Glyph; label: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.detail}>
      <View style={[styles.detailIcon, { backgroundColor: colors.muted }]}>
        <SymbolView name={icon} size={13} tintColor={colors.mutedForeground} />
      </View>
      <ThemedText variant="subheadline" numberOfLines={1}>
        {label}
      </ThemedText>
    </View>
  );
}

function Chip({ label, icon }: { label: string; icon?: Glyph }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.chip, { borderColor: colors.border }]}>
      {icon ? (
        <SymbolView name={icon} size={15} tintColor={colors.foreground} />
      ) : null}
      <ThemedText variant="subheadline" style={styles.chipText}>
        {label}
      </ThemedText>
    </View>
  );
}

export function QuickAddHero({
  active,
  height,
}: {
  active: boolean;
  height: number;
}) {
  const { colors } = useTheme();
  const composerHeight = fit(height - spacing[8], 340, 440);
  const composerStyle = useReveal(active, 80, 20);

  return (
    <View
      style={styles.stage}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.stack}>
        {layers
          .map((layer, index) => (
            <StackLayer
              key={layer.inset}
              {...layer}
              active={active}
              delay={260 + index * 90}
            />
          ))
          .reverse()}

        <Animated.View style={composerStyle}>
          <Surface
            radius={radius["4xl"]}
            style={[
              styles.composer,
              {
                height: composerHeight,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.body}>
              <View style={styles.header}>
                <SymbolView
                  name={{ ios: "square.and.pencil", android: "edit" }}
                  size={15}
                  tintColor={colors.mutedForeground}
                />
                <ThemedText variant="subheadline" tone="muted">
                  Ajout rapide
                </ThemedText>
              </View>
              <ThemedText variant="body" style={styles.prompt}>
                Déjeuner avec Camille demain à 12:30
              </ThemedText>
              <ThemedText variant="body" tone="muted" numberOfLines={2}>
                Réserver une table pour deux et apporter les maquettes du
                projet.
              </ThemedText>
            </View>
            <View style={styles.details}>
              {details.map((detail) => (
                <DetailRow
                  key={detail.key}
                  icon={detail.icon}
                  label={detail.label}
                />
              ))}
            </View>
            <View style={styles.toolbar}>
              <Chip
                label="Demain 12:30"
                icon={{ ios: "calendar", android: "event" }}
              />
              <Chip label="Perso ›" />
              <View style={[styles.send, { backgroundColor: colors.primary }]}>
                <SymbolView
                  name={{ ios: "arrow.up", android: "arrow_upward" }}
                  size={17}
                  weight="bold"
                  tintColor={colors.primaryForeground}
                />
              </View>
            </View>
          </Surface>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: "100%",
    maxWidth: 420,
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
  },
  stack: {
    position: "relative",
  },
  layer: {
    position: "absolute",
    top: 0,
  },
  composer: {
    justifyContent: "space-between",
    gap: spacing[4],
    padding: spacing[5],
    paddingTop: spacing[6],
  },
  body: {
    gap: spacing[3],
  },
  details: {
    gap: spacing[2],
  },
  detail: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  detailIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  prompt: {
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.4,
    fontWeight: "600",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[2],
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    height: 38,
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontWeight: "500",
  },
  send: {
    marginLeft: "auto",
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
});
