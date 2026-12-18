import { Platform } from "react-native";

export const roundedFont = Platform.select({
  ios: "ui-rounded",
  default: undefined,
});
