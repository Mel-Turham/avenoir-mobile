import { Host } from "@expo/ui";
import { Divider as SwiftDivider } from "@expo/ui/swift-ui";
import type { StyleProp, ViewStyle } from "react-native";

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <Host matchContents={{ vertical: true }} style={style}>
      <SwiftDivider />
    </Host>
  );
}
