import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { Avatar } from "@/shared/components/atoms/avatar";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { people } from "../helpers/mock-data";
import type { AgendaEvent } from "../types";
import { HomeCard } from "./home-card";

type AgendaCardProps = {
  events: AgendaEvent[];
  onOpenCalendar?: () => void;
};

export function AgendaCard({ events, onOpenCalendar }: AgendaCardProps) {
  const { colors } = useTheme();
  const live = events.find((event) => event.status === "live");

  return (
    <HomeCard
      title="Agenda du jour"
      subtitle={`${events.length} événements au programme`}
      action="Calendrier"
      onAction={onOpenCalendar}
    >
      <View style={styles.list}>
        {events.map((event) => {
          const color = colors.system[event.color];
          const isLive = event.status === "live";

          return (
            <View
              key={event.id}
              style={[
                styles.row,
                event.status === "past" && styles.past,
                isLive && {
                  backgroundColor: withAlpha(colors.system.red, 0.06),
                },
              ]}
            >
              <View style={styles.time}>
                <ThemedText variant="footnote" style={styles.medium}>
                  {event.start}
                </ThemedText>
                <ThemedText variant="footnote" tone="muted">
                  {event.end}
                </ThemedText>
              </View>
              <View
                style={[
                  styles.marker,
                  {
                    backgroundColor: isLive ? withAlpha(color, 0.3) : color,
                  },
                ]}
              >
                {isLive ? (
                  <View
                    style={[
                      styles.markerFill,
                      {
                        backgroundColor: color,
                        height: `${(event.progress ?? 0) * 100}%`,
                      },
                    ]}
                  />
                ) : null}
              </View>
              <View style={styles.text}>
                <View style={styles.titleRow}>
                  <ThemedText
                    variant="subheadline"
                    numberOfLines={1}
                    style={[styles.medium, styles.shrink]}
                  >
                    {event.title}
                  </ThemedText>
                  {isLive ? (
                    <View
                      style={[
                        styles.live,
                        { backgroundColor: colors.system.red },
                      ]}
                    >
                      <ThemedText
                        variant="caption2"
                        style={[
                          styles.liveText,
                          { color: colors.primaryForeground },
                        ]}
                      >
                        EN COURS
                      </ThemedText>
                    </View>
                  ) : null}
                </View>
                <View style={styles.place}>
                  <SymbolView
                    name={{ ios: "mappin.and.ellipse", android: "location_on" }}
                    size={11}
                    tintColor={colors.mutedForeground}
                  />
                  <ThemedText variant="footnote" tone="muted">
                    {event.place}
                  </ThemedText>
                </View>
              </View>
              {event.attendees ? (
                <View style={styles.attendees}>
                  {event.attendees.map((id, index) => (
                    <Avatar
                      key={id}
                      initials={people[id].initials}
                      color={people[id].color}
                      size={24}
                      ring
                      style={{
                        marginLeft: index === 0 ? 0 : -5,
                        zIndex: event.attendees
                          ? event.attendees.length - index
                          : 0,
                      }}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      {live ? (
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <View style={[styles.dot, { backgroundColor: colors.system.red }]} />
          <ThemedText variant="footnote" tone="muted">
            En cours :{" "}
            <ThemedText variant="footnote" style={styles.medium}>
              {live.title}
            </ThemedText>{" "}
            jusqu’à {live.end}
          </ThemedText>
        </View>
      ) : null}
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing[1],
    marginTop: spacing[2],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    padding: spacing[2],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  past: {
    opacity: 0.5,
  },
  time: {
    width: 44,
  },
  medium: {
    fontWeight: "500",
  },
  marker: {
    width: 4,
    height: 40,
    borderRadius: 2,
    overflow: "hidden",
  },
  markerFill: {
    width: 4,
    borderRadius: 2,
  },
  text: {
    flex: 1,
    gap: spacing[0.5],
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  shrink: {
    flexShrink: 1,
  },
  live: {
    paddingHorizontal: spacing[1.5],
    paddingVertical: spacing[0.5],
    borderRadius: radius.full,
  },
  liveText: {
    fontWeight: "700",
  },
  place: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  attendees: {
    flexDirection: "row",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[1],
    paddingTop: spacing[3],
    paddingLeft: spacing[2],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
