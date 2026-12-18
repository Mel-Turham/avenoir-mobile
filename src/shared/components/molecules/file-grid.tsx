import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { spacing } from "@/shared/theme";

import { FileCard, type FileCardItem } from "./file-card";

export type FileGridItem = FileCardItem;

const minCard = 104;
const gap = spacing[2];

export function FileGrid({ items }: { items: FileGridItem[] }) {
  const [width, setWidth] = useState(0);
  const columns = Math.min(
    3,
    Math.max(2, Math.floor((width + gap) / (minCard + gap))),
  );
  const cardWidth = (width - gap * (columns - 1)) / columns;

  return (
    <View
      style={styles.grid}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0
        ? items.map((item) => (
            <FileCard key={item.id} item={item} width={cardWidth} />
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap,
  },
});
