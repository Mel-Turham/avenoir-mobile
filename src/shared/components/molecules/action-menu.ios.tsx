import { Host } from "@expo/ui";
import { Button, Divider, HStack, Image, Menu, Text } from "@expo/ui/swift-ui";
import {
  accessibilityLabel as accessibilityLabelModifier,
  background,
  disabled as disabledModifier,
  font,
  foregroundStyle,
  frame,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers";
import type { SFSymbol } from "expo-symbols";
import { Fragment } from "react";

import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

import type { ActionMenuProps } from "./action-menu.types";

export function ActionMenu({
  accessibilityLabel,
  title,
  items,
}: ActionMenuProps) {
  const { colors } = useTheme();

  return (
    <Host matchContents>
      <Menu
        label={
          title ? (
            <HStack
              spacing={4}
              modifiers={[
                padding({ horizontal: 12, vertical: 6 }),
                background(withAlpha(colors.primary, 0.14), shapes.capsule()),
                accessibilityLabelModifier(accessibilityLabel),
              ]}
            >
              <Image systemName="plus" size={11} color={colors.primary} />
              <Text
                modifiers={[
                  font({ textStyle: "footnote", weight: "semibold" }),
                  foregroundStyle(colors.primary),
                ]}
              >
                {title}
              </Text>
            </HStack>
          ) : (
            <Image
              systemName="ellipsis"
              size={17}
              color={colors.mutedForeground}
              modifiers={[
                frame({ width: 32, height: 32 }),
                accessibilityLabelModifier(accessibilityLabel),
              ]}
            />
          )
        }
      >
        {items.map((item, index) => (
          <Fragment key={item.key}>
            {item.destructive && index > 0 && !items[index - 1].destructive ? (
              <Divider />
            ) : null}
            <Button
              label={item.label}
              systemImage={item.icon.ios as SFSymbol}
              role={item.destructive ? "destructive" : "default"}
              onPress={item.onPress}
              modifiers={item.disabled ? [disabledModifier(true)] : []}
            />
          </Fragment>
        ))}
      </Menu>
    </Host>
  );
}
