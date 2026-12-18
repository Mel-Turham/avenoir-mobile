import { Host } from "@expo/ui";
import { DatePicker } from "@expo/ui/swift-ui";
import {
  clipShape,
  datePickerStyle,
  labelsHidden,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";

import type { DateFieldProps } from "./date-field.types";

export function DateField({ value, mode, onChange }: DateFieldProps) {
  const { colors } = useTheme();

  return (
    <Host matchContents>
      <DatePicker
        selection={value}
        displayedComponents={[mode === "date" ? "date" : "hourAndMinute"]}
        onDateChange={onChange}
        modifiers={[
          datePickerStyle("compact"),
          labelsHidden(),
          tint(colors.primary),
          clipShape("capsule"),
        ]}
      />
    </Host>
  );
}
