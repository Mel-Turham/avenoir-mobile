import { Fragment } from "react";
import { StyleSheet, View } from "react-native";

import { IconTile, iconTileWidth } from "@/shared/components/atoms/icon-tile";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import type { AgendaEvent } from "../types";
import { HomeCard } from "./home-card";

type UpcomingListProps = {
  title: string;
  events: AgendaEvent[];
  emptyLabel: string;
  onOpenCalendar: () => void;
};

function EventRow({ event }: { event: AgendaEvent }) {
  const { colors } = useTheme();
  const live = event.status === "live";
  const meta = [`${event.start} – ${event.end}`, event.place]
    .filter(Boolean)
    .join(" · ");

  return (
    <View
      style={[styles.row, event.status === "past" && styles.past]}
      accessible
      accessibilityLabel={`${event.title}, ${meta}${live ? ", en cours" : ""}`}
    >
      <IconTile icon={event.icon} color={colors.system[event.color]} />
      <View style={styles.text}>
        <ThemedText variant="body" numberOfLines={1}>
          {event.title}
        </ThemedText>
        <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
          {live ? (
            <ThemedText
              variant="footnote"
              style={[styles.live, { color: colors.system.red }]}
            >
              En cours ·{" "}
            </ThemedText>
          ) : null}
          {meta}
        </ThemedText>
      </View>
    </View>
  );
}

export function UpcomingList({
  title,
  events,
  emptyLabel,
  onOpenCalendar,
}: UpcomingListProps) {
  const { colors } = useTheme();

  return (
    <HomeCard
      title={title}
      action="Calendrier"
      onAction={onOpenCalendar}
      gap={spacing[2]}
    >
      {events.length === 0 ? (
        <EmptyState illustration="coffee" width={120} message={emptyLabel} />
      ) : (
        <View>
          {events.map((event, index) => (
            <Fragment key={event.id}>
              {index > 0 ? (
                <View
                  style={[styles.separator, { backgroundColor: colors.border }]}
                />
              ) : null}
              <EventRow event={event} />
            </Fragment>
          ))}
        </View>
      )}
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[2],
  },
  past: {
    opacity: 0.5,
  },
  text: {
    flex: 1,
    gap: spacing[0.5],
  },
  live: {
    fontWeight: "600",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: iconTileWidth() + spacing[3],
  },
});
