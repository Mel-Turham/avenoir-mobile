import { type DimensionValue, StyleSheet, View } from "react-native";

import {
  SkeletonCircle,
  SkeletonLine,
} from "@/shared/components/atoms/skeleton";
import { spacing } from "@/shared/theme";

const inboxWidths: {
  title: DimensionValue;
  first: DimensionValue;
  second: DimensionValue;
}[] = [
  { title: "46%", first: "78%", second: "92%" },
  { title: "58%", first: "64%", second: "84%" },
  { title: "38%", first: "82%", second: "88%" },
  { title: "52%", first: "70%", second: "76%" },
];

export function InboxRowSkeleton({
  index,
  avatar = 50,
  lines = 1,
}: {
  index: number;
  avatar?: number;
  lines?: 1 | 2;
}) {
  const widths = inboxWidths[index % inboxWidths.length];

  return (
    <View style={styles.row}>
      <View style={styles.unread} />
      <SkeletonCircle size={avatar} />
      <View style={styles.text}>
        <View style={styles.head}>
          <View style={styles.flex}>
            <SkeletonLine variant="headline" width={widths.title} />
          </View>
          <SkeletonLine variant="footnote" width={36} />
        </View>
        <SkeletonLine variant="subheadline" width={widths.first} />
        {lines > 1 ? (
          <SkeletonLine variant="subheadline" width={widths.second} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: 10,
    paddingRight: spacing[4],
  },
  unread: {
    width: spacing[3],
    marginRight: -spacing[1.5],
  },
  text: {
    flex: 1,
    gap: 2,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  flex: {
    flex: 1,
  },
});
