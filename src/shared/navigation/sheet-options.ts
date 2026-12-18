import { useTheme } from "@/shared/hooks/use-theme";
import { surfaces } from "@/shared/theme";

type Detents = "fitToContents" | number[];

export function useSheetOptions() {
  const { scheme } = useTheme();

  return (detents: Detents = "fitToContents") =>
    ({
      headerShown: false,
      presentation: "formSheet",
      sheetAllowedDetents: detents,
      sheetGrabberVisible: true,
      sheetCornerRadius: 34,
      contentStyle: { backgroundColor: surfaces[scheme].sheet },
    }) as const;
}
