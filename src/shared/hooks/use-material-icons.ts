import {
  type AndroidSymbol,
  unstable_getMaterialSymbolSourceAsync,
} from "expo-symbols";
import { useEffect, useState } from "react";
import { type ImageSourcePropType, Platform } from "react-native";

export function useMaterialIcons<Key extends string>(
  icons: Record<Key, AndroidSymbol>,
  color: string,
  size = 24,
) {
  const [sources, setSources] = useState<
    Partial<Record<Key, ImageSourcePropType>>
  >({});
  const signature = JSON.stringify(icons);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    let alive = true;
    const entries = Object.entries(JSON.parse(signature)) as [
      Key,
      AndroidSymbol,
    ][];
    Promise.all(
      entries.map(async ([key, name]) => {
        const source = await unstable_getMaterialSymbolSourceAsync(
          name,
          size,
          color,
        );
        return [key, source] as const;
      }),
    ).then((loaded) => {
      if (!alive) return;
      const next: Partial<Record<Key, ImageSourcePropType>> = {};
      for (const [key, source] of loaded) {
        if (source) next[key] = source;
      }
      setSources(next);
    });
    return () => {
      alive = false;
    };
  }, [signature, color, size]);

  return sources;
}
