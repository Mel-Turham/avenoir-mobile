import { Host } from "@expo/ui";
import { HStack, Image, Menu, Picker, Text } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  background,
  clipShape,
  font,
  foregroundStyle,
  frame,
  padding,
  shapes,
  tag,
} from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/shared/hooks/use-theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";

import type { SelectMenuProps } from "./select-menu.types";

export function SelectMenu<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel: label11y,
  label,
  prefix,
  variant = "plain",
  indicator = "down",
  active = false,
  accent,
  tone,
}: SelectMenuProps<T>) {
  const { colors, scheme } = useTheme();
  const selected = options.find((option) => option.value === value);
  const chip = variant === "chip";
  const tint = accent ?? colors.primary;
  const foreground =
    tone ??
    (chip ? (active ? tint : colors.foreground) : colors.mutedForeground);
  const fill = active
    ? withAlpha(tint, scheme === "dark" ? 0.22 : 0.13)
    : groupedFill[scheme];
  const leading = label ? undefined : selected;

  return (
    <Host matchContents>
      <Menu
        label={
          <HStack
            spacing={5}
            modifiers={[
              ...(chip
                ? [
                    padding({ horizontal: 12, vertical: 7 }),
                    background(fill, shapes.capsule()),
                  ]
                : []),
              accessibilityLabel(label11y),
            ]}
          >
            {leading?.initials ? (
              <Text
                modifiers={[
                  font({ size: 9, weight: "semibold" }),
                  foregroundStyle("#FFFFFF"),
                  frame({ width: 20, height: 20 }),
                  background(leading.color ?? colors.mutedForeground),
                  clipShape("circle"),
                ]}
              >
                {leading.initials}
              </Text>
            ) : null}
            {leading && !leading.initials && leading.icon ? (
              <Image
                systemName={leading.icon.ios}
                size={leading.iconSize ?? 13}
                variableValue={leading.variable}
                color={leading.color ?? foreground}
              />
            ) : null}
            {prefix ? (
              <Text
                modifiers={[
                  font({ size: 15 }),
                  foregroundStyle(colors.mutedForeground),
                ]}
              >
                {prefix}
              </Text>
            ) : null}
            <Text
              modifiers={[
                font({
                  size: 15,
                  weight: prefix ? "semibold" : chip ? "medium" : "regular",
                }),
                foregroundStyle(foreground),
              ]}
            >
              {label ?? selected?.label ?? ""}
            </Text>
            <Image
              systemName={
                indicator === "down" ? "chevron.down" : "chevron.right"
              }
              size={indicator === "down" ? 10 : 12}
              color={chip ? foreground : colors.mutedForeground}
            />
          </HStack>
        }
      >
        <Picker
          selection={value}
          onSelectionChange={(next: T) => onChange(next)}
        >
          {options.map((option) => (
            <Text key={option.value} modifiers={[tag(option.value)]}>
              {option.label}
            </Text>
          ))}
        </Picker>
      </Menu>
    </Host>
  );
}
