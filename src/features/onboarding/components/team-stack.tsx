import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { fit } from "../helpers/fit";
import { teamMembers } from "../helpers/steps";
import { useReveal } from "../helpers/use-reveal";
import type { Presence, TeamMember } from "../types";
import { FlatAvatar } from "./flat-avatar";

const presenceLabel: Record<Presence, string> = {
  available: "Disponible",
  meeting: "En réunion",
  off: "En congé",
};

const cardHeight = 76;
const tiltSlack = spacing[6];
// Keeps the tilted stack clear of the title below it.
const lift = spacing[8];
const depth = [
  { scale: 0.84, opacity: 0.3, shift: -6 },
  { scale: 0.89, opacity: 0.5, shift: 10 },
  { scale: 0.94, opacity: 0.75, shift: -4 },
  { scale: 0.98, opacity: 1, shift: 12 },
  { scale: 1, opacity: 1, shift: 0 },
];

function MemberCard({
  member,
  index,
  active,
  rowStep,
}: {
  member: TeamMember;
  index: number;
  active: boolean;
  rowStep: number;
}) {
  const { colors } = useTheme();
  const revealStyle = useReveal(active, index * 80, 24);
  const layer = depth[index];
  const tint = {
    available: colors.system.green,
    meeting: colors.system.orange,
    off: colors.system.gray,
  }[member.presence];

  return (
    <View
      style={[
        styles.anchor,
        {
          top: index * rowStep,
          opacity: layer.opacity,
          transform: [{ translateX: layer.shift }, { scale: layer.scale }],
        },
      ]}
    >
      <Animated.View style={revealStyle}>
        <Surface
          radius={radius["2xl"]}
          style={[
            styles.card,
            {
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.border,
            },
          ]}
        >
          <FlatAvatar color={member.color} size={44} rounded="square" />
          <View style={styles.text}>
            <ThemedText variant="body" style={styles.name} numberOfLines={1}>
              {member.name}
            </ThemedText>
            <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
              {member.role}
            </ThemedText>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.muted }]}>
            <View style={[styles.dot, { backgroundColor: tint }]} />
            <ThemedText variant="caption1" style={styles.badgeText}>
              {presenceLabel[member.presence]}
            </ThemedText>
          </View>
        </Surface>
      </Animated.View>
    </View>
  );
}

export function TeamStack({
  active,
  height,
}: {
  active: boolean;
  height: number;
}) {
  const gaps = teamMembers.length - 1;
  const rowStep = fit((height - lift - cardHeight - tiltSlack) / gaps, 54, 88);

  return (
    <View
      style={styles.stage}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.tilt, { height: rowStep * gaps + cardHeight }]}>
        {teamMembers.map((member, index) => (
          <MemberCard
            key={member.key}
            member={member}
            index={index}
            active={active}
            rowStep={rowStep}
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
    marginBottom: lift,
  },
  tilt: {
    transform: [{ rotate: "-4deg" }],
  },
  anchor: {
    position: "absolute",
    left: 0,
    right: 0,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    height: cardHeight,
    paddingHorizontal: spacing[4],
  },
  text: {
    flex: 1,
    gap: 1,
  },
  name: {
    fontWeight: "600",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
  badgeText: {
    fontWeight: "600",
  },
});
