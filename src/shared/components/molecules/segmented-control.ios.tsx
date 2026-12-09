import { Host } from "@expo/ui";
import { Picker, Text } from "@expo/ui/swift-ui";
import { pickerStyle, tag } from "@expo/ui/swift-ui/modifiers";

import type { SegmentedControlProps } from "./segmented-control.types";

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  style,
}: SegmentedControlProps<T>) {
  return (
    <Host matchContents={{ vertical: true }} style={style}>
      <Picker
        selection={value}
        onSelectionChange={(next: T) => onChange(next)}
        modifiers={[pickerStyle("segmented")]}
      >
        {options.map((option) => (
          <Text key={option.value} modifiers={[tag(option.value)]}>
            {option.label}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}
