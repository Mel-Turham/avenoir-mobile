import { Host } from "@expo/ui";
import {
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Text,
} from "@expo/ui/jetpack-compose";

import type { SegmentedControlProps } from "./segmented-control.types";

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  style,
}: SegmentedControlProps<T>) {
  return (
    <Host matchContents={{ vertical: true }} style={style}>
      <SingleChoiceSegmentedButtonRow>
        {options.map((option) => (
          <SegmentedButton
            key={option.value}
            selected={option.value === value}
            onClick={() => onChange(option.value)}
          >
            <SegmentedButton.Label>
              <Text>{option.label}</Text>
            </SegmentedButton.Label>
          </SegmentedButton>
        ))}
      </SingleChoiceSegmentedButtonRow>
    </Host>
  );
}
