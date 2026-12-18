import { Fragment } from "react";
import { type DimensionValue, StyleSheet, View } from "react-native";

import { iconTileWidth } from "@/shared/components/atoms/icon-tile";
import { Skeleton, SkeletonRing } from "@/shared/components/atoms/skeleton";
import { HatchedBarChartSkeleton } from "@/shared/components/molecules/hatched-bar-chart";
import { radius, spacing } from "@/shared/theme";

import { HomeCard } from "./home-card";

const gaugeSize = 96;
const gaugeStroke = 9;

const eventRows: {
  key: string;
  title: DimensionValue;
  meta: DimensionValue;
}[] = [
  { key: "first", title: "58%", meta: "42%" },
  { key: "second", title: "70%", meta: "36%" },
  { key: "third", title: "46%", meta: "50%" },
];

function CardHeader({
  title,
  accessory,
}: {
  title: number;
  accessory: number;
}) {
  return (
    <View style={styles.header}>
      <Skeleton width={title} height={17} />
      <Skeleton width={accessory} height={14} radius={radius.full} />
    </View>
  );
}

export function DayHeroSkeleton() {
  return (
    <HomeCard>
      <View style={styles.heroRow}>
        <View style={styles.heroText}>
          <Skeleton width={96} height={14} />
          <Skeleton width={120} height={30} />
          <Skeleton width={128} height={12} />
        </View>
        <View style={styles.gauge}>
          <SkeletonRing size={gaugeSize} stroke={gaugeStroke} />
          <View style={styles.gaugeCenter}>
            <Skeleton width={26} height={20} />
            <Skeleton width={44} height={10} />
          </View>
        </View>
      </View>
    </HomeCard>
  );
}

export function UpcomingSkeleton() {
  return (
    <HomeCard gap={spacing[2]}>
      <CardHeader title={150} accessory={84} />
      <View>
        {eventRows.map((row, index) => (
          <Fragment key={row.key}>
            {index > 0 ? <View style={styles.separator} /> : null}
            <View style={styles.eventRow}>
              <Skeleton
                width={iconTileWidth()}
                height={iconTileWidth()}
                radius={radius.md}
              />
              <View style={styles.eventText}>
                <Skeleton width={row.title} height={15} />
                <Skeleton width={row.meta} height={11} />
              </View>
            </View>
          </Fragment>
        ))}
      </View>
    </HomeCard>
  );
}

export function HoursChartSkeleton() {
  return (
    <HomeCard gap={spacing[4]}>
      <CardHeader title={130} accessory={92} />
      <HatchedBarChartSkeleton />
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[2],
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
  },
  heroText: {
    flex: 1,
    gap: spacing[2],
  },
  gauge: {
    width: gaugeSize,
    height: gaugeSize,
  },
  gaugeCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[1],
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[2],
  },
  eventText: {
    flex: 1,
    gap: spacing[1.5],
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: iconTileWidth() + spacing[3],
  },
});
