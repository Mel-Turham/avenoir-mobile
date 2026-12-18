import * as Haptics from "expo-haptics";
import { useCallback, useState } from "react";
import { RefreshControl } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { wait } from "@/shared/utils/time";

const minimumSpin = 900;

export function usePullRefresh(work?: () => Promise<unknown> | undefined) {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRefreshing(true);
    try {
      await Promise.all([work?.(), wait(minimumSpin)]);
    } finally {
      setRefreshing(false);
    }
  }, [work]);

  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={colors.mutedForeground}
      colors={[colors.primary]}
      progressBackgroundColor={colors.card}
    />
  );
}
