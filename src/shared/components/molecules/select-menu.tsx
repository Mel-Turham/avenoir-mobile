import { Host } from "@expo/ui";
import {
  DropdownMenu,
  DropdownMenuItem,
  RNHostView,
  Text,
} from "@expo/ui/jetpack-compose";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill, withAlpha } from "@/shared/utils/color";

import type { SelectMenuProps } from "./select-menu.types";

export function SelectMenu<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  label,
  prefix,
  variant = "plain",
  indicator = "down",
  active = false,
  accent,
  tone,
}: SelectMenuProps<T>) {
  const { colors, scheme } = useTheme();
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const chip = variant === "chip";
  const tint = accent ?? colors.primary;
  const foreground =
    tone ??
    (chip ? (active ? tint : colors.foreground) : colors.mutedForeground);
  const leading = label ? undefined : selected;

  return (
    <Host matchContents>
      <DropdownMenu expanded={open} onDismissRequest={() => setOpen(false)}>
        <DropdownMenu.Trigger>
          <RNHostView matchContents>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={accessibilityLabel}
              onPress={() => setOpen(true)}
              style={[
                styles.trigger,
                chip && styles.chip,
                chip && {
                  backgroundColor: active
                    ? withAlpha(tint, scheme === "dark" ? 0.22 : 0.13)
                    : groupedFill[scheme],
                },
              ]}
            >
              {leading?.initials ? (
                <View
                  style={[
                    styles.initials,
                    {
                      backgroundColor: leading.color ?? colors.mutedForeground,
                    },
                  ]}
                >
                  <ThemedText
                    variant="caption2"
                    style={[styles.initialsText, { color: "#FFFFFF" }]}
                  >
                    {leading.initials}
                  </ThemedText>
                </View>
              ) : null}
              {leading && !leading.initials && leading.icon ? (
                <SymbolView
                  name={leading.icon}
                  size={leading.iconSize ?? 13}
                  tintColor={leading.color ?? foreground}
                />
              ) : null}
              {prefix ? (
                <ThemedText variant="subheadline" tone="muted">
                  {prefix}
                </ThemedText>
              ) : null}
              <ThemedText
                variant="subheadline"
                style={[
                  chip && styles.medium,
                  prefix ? styles.strong : null,
                  { color: foreground },
                ]}
              >
                {label ?? selected?.label ?? ""}
              </ThemedText>
              <SymbolView
                name={
                  indicator === "down"
                    ? { ios: "chevron.down", android: "keyboard_arrow_down" }
                    : { ios: "chevron.right", android: "chevron_right" }
                }
                size={14}
                tintColor={chip ? foreground : colors.mutedForeground}
              />
            </Pressable>
          </RNHostView>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {options.map((option) => (
            <DropdownMenuItem
              key={option.value}
              onClick={() => {
                setOpen(false);
                onChange(option.value);
              }}
            >
              <DropdownMenuItem.Text>
                <Text>
                  {option.value === value ? `${option.label} ✓` : option.label}
                </Text>
              </DropdownMenuItem.Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenu.Items>
      </DropdownMenu>
    </Host>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  chip: {
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  strong: {
    fontWeight: "600",
  },
  medium: {
    fontWeight: "500",
  },
  initials: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  initialsText: {
    fontSize: 9,
    fontWeight: "600",
  },
});
