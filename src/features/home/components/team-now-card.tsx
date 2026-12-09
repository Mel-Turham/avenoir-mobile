import { StyleSheet, View } from "react-native";

import { Avatar } from "@/shared/components/atoms/avatar";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import type { SystemColor } from "@/shared/theme";
import { spacing } from "@/shared/theme";

import { people } from "../helpers/mock-data";
import type { Presence, TeamMember } from "../types";
import { HomeCard } from "./home-card";

const presenceColor: Record<Presence, SystemColor> = {
  available: "green",
  busy: "orange",
  away: "gray",
};

type TeamNowCardProps = {
  members: TeamMember[];
  onOpenTeam?: () => void;
};

export function TeamNowCard({ members, onOpenTeam }: TeamNowCardProps) {
  const { colors } = useTheme();
  const count = (presence: Presence) =>
    members.filter((member) => member.presence === presence).length;
  const segments = (["available", "busy", "away"] as const).filter(
    (presence) => count(presence) > 0,
  );

  return (
    <HomeCard
      title="Équipe maintenant"
      subtitle={`${count("available")} disponibles sur ${members.length}`}
      action="Équipe"
      onAction={onOpenTeam}
    >
      <View style={styles.split}>
        {segments.map((presence) => (
          <View
            key={presence}
            style={[
              styles.segment,
              {
                flex: count(presence),
                backgroundColor:
                  presence === "away"
                    ? colors.mutedForeground
                    : colors.system[presenceColor[presence]],
              },
            ]}
          />
        ))}
      </View>
      {members.map((member) => {
        const person = people[member.person];

        return (
          <View key={member.person} style={styles.row}>
            <View>
              <Avatar
                initials={person.initials}
                color={person.color}
                size={36}
              />
              <View
                style={[
                  styles.presence,
                  {
                    borderColor: colors.card,
                    backgroundColor:
                      member.presence === "away"
                        ? colors.mutedForeground
                        : colors.system[presenceColor[member.presence]],
                  },
                ]}
              />
            </View>
            <View style={styles.text}>
              <ThemedText variant="subheadline" style={styles.name}>
                {person.name}
              </ThemedText>
              <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
                {member.status}
              </ThemedText>
            </View>
            <ThemedText variant="footnote" tone="muted">
              {member.load} %
            </ThemedText>
          </View>
        );
      })}
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  split: {
    flexDirection: "row",
    gap: spacing[1],
    paddingTop: 10,
    paddingBottom: spacing[2],
  },
  segment: {
    height: 8,
    borderRadius: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[2],
  },
  presence: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 13,
    height: 13,
    borderRadius: 6.5,
    borderWidth: 2,
  },
  text: {
    flex: 1,
    gap: 1,
  },
  name: {
    fontWeight: "500",
  },
});
