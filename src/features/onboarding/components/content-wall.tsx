import RNMaskedView from "@react-native-masked-view/masked-view";
import { SymbolView } from "expo-symbols";
import { type ComponentType, type ReactElement, useEffect } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { GlossRim } from "@/shared/components/atoms/gloss-rim";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { wallRows } from "../helpers/steps";
import { useReveal } from "../helpers/use-reveal";
import type { WallTile } from "../types";

const MaskedView = RNMaskedView as unknown as ComponentType<
  ViewProps & { maskElement: ReactElement }
>;

const tileWidth = 172;
const gap = spacing[1.5];
const rowCount = 5;
const pixelsPerSecond = 18;

function Tile({ tile }: { tile: WallTile }) {
  const { colors, scheme } = useTheme();
  const tint =
    tile.color === "primary" ? colors.primary : colors.system[tile.color];

  return (
    <Surface
      radius={radius["2xl"]}
      style={[
        styles.tile,
        {
          boxShadow: "none",
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
      ]}
    >
      <SymbolView name={tile.icon} size={18} tintColor={tint} />
      <View style={styles.tileText}>
        <ThemedText
          variant="subheadline"
          style={styles.tileTitle}
          numberOfLines={1}
        >
          {tile.title}
        </ThemedText>
        <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
          {tile.meta}
        </ThemedText>
      </View>
      <GlossRim
        radius={radius["2xl"]}
        color={scheme === "light" ? tint : undefined}
        intensity={0.5}
      />
    </Surface>
  );
}

function MarqueeRow({
  tiles,
  reverse,
  active,
  delay,
}: {
  tiles: WallTile[];
  reverse: boolean;
  active: boolean;
  delay: number;
}) {
  const reducedMotion = useReducedMotion();
  const offset = useSharedValue(0);
  const runWidth = tiles.length * (tileWidth + gap);
  const revealStyle = useReveal(active, delay, 18);

  useEffect(() => {
    if (reducedMotion || !active) {
      cancelAnimation(offset);
      return;
    }
    offset.value = 0;
    offset.value = withRepeat(
      withTiming(1, {
        duration: (runWidth / pixelsPerSecond) * 1000,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  }, [active, offset, reducedMotion, runWidth]);

  const style = useAnimatedStyle(() => {
    const start = reverse ? -runWidth : 0;
    const end = reverse ? 0 : -runWidth;
    return {
      transform: [{ translateX: start + (end - start) * offset.value }],
    };
  });

  return (
    <Animated.View style={revealStyle}>
      <Animated.View style={[styles.row, style]}>
        {[...tiles, ...tiles].map((tile, index) => (
          <Tile
            key={`${tile.key}-${index < tiles.length ? "a" : "b"}`}
            tile={tile}
          />
        ))}
      </Animated.View>
    </Animated.View>
  );
}

const rows = Array.from({ length: rowCount }, (_, index) => ({
  key: `row-${index}`,
  tiles: wallRows[index % wallRows.length],
}));

export function ContentWall({ active }: { active: boolean }) {
  return (
    <MaskedView
      style={styles.wall}
      maskElement={<View style={styles.mask} />}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.tilted}>
        {rows.map((row, index) => (
          <MarqueeRow
            key={row.key}
            tiles={row.tiles}
            reverse={index % 2 === 1}
            active={active}
            delay={index * 90}
          />
        ))}
      </View>
    </MaskedView>
  );
}

const styles = StyleSheet.create({
  wall: {
    alignSelf: "stretch",
    height: "100%",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  mask: {
    flex: 1,
    backgroundImage:
      "linear-gradient(to bottom, transparent 0%, black 22%, black 60%, transparent 88%)",
  },
  tilted: {
    width: "180%",
    gap,
    transform: [{ rotate: "-12deg" }],
  },
  row: {
    flexDirection: "row",
    gap,
    paddingLeft: gap,
  },
  tile: {
    width: tileWidth,
    gap: spacing[2],
    padding: spacing[3],
  },
  tileText: {
    gap: 2,
  },
  tileTitle: {
    fontWeight: "600",
  },
});
