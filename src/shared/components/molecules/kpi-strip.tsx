import { SymbolView } from "expo-symbols";
import { FlatList, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Skeleton, SkeletonLine } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import {
  radius,
  type SystemColor,
  screenPadding,
  spacing,
} from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

export type Kpi = {
  key: string;
  label: string;
  value: string;
  caption: string;
  icon: Glyph;
  color: SystemColor;
};

const roundedFont = Platform.select({
  ios: "ui-rounded",
  default: undefined,
});

export const kpiCardWidth = 148;
const cardWidth = kpiCardWidth;
const gap = spacing[2];
const shadowRoom = spacing[2];

function KpiCard({ item }: { item: Kpi }) {
  const { colors } = useTheme();

  return (
    <Surface
      radius={radius["2xl"]}
      style={styles.card}
      accessible
      accessibilityLabel={`${item.label} : ${item.value}, ${item.caption}`}
    >
      <View style={styles.label}>
        <SymbolView
          name={item.icon}
          size={16}
          tintColor={colors.system[item.color]}
        />
        <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
          {item.label}
        </ThemedText>
      </View>
      <View>
        <ThemedText variant="title2" numberOfLines={1} style={styles.value}>
          {item.value}
        </ThemedText>
        <ThemedText variant="caption1" tone="muted" numberOfLines={2}>
          {item.caption}
        </ThemedText>
      </View>
    </Surface>
  );
}

export function KpiStrip({ items }: { items: Kpi[] }) {
  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={(item) => item.key}
      renderItem={({ item }) => <KpiCard item={item} />}
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardWidth + gap}
      decelerationRate="fast"
      style={styles.list}
      contentContainerStyle={styles.content}
    />
  );
}

const skeletonCards = ["k1", "k2", "k3"];

export function KpiStripSkeleton() {
  return (
    <ScrollView
      horizontal
      scrollEnabled={false}
      showsHorizontalScrollIndicator={false}
      style={styles.list}
      contentContainerStyle={styles.content}
    >
      {skeletonCards.map((key) => (
        <Surface key={key} radius={radius["2xl"]} style={styles.card}>
          <View style={styles.label}>
            <Skeleton width={16} height={16} radius={radius.sm} />
            <SkeletonLine variant="footnote" width={64} />
          </View>
          <View>
            <SkeletonLine variant="title2" width={70} />
            <SkeletonLine variant="caption1" width="92%" />
            <SkeletonLine variant="caption1" width="58%" />
          </View>
        </Surface>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    marginHorizontal: -screenPadding,
    marginVertical: -shadowRoom,
    flexGrow: 0,
  },
  content: {
    gap,
    paddingHorizontal: screenPadding,
    paddingVertical: shadowRoom,
  },
  card: {
    width: cardWidth,
    justifyContent: "space-between",
    gap: spacing[3],
    padding: 14,
  },
  label: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  value: {
    fontFamily: roundedFont,
    fontWeight: "600",
  },
});
