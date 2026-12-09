import { Platform } from "react-native";

export const roundedFont = Platform.select({
  ios: "ui-rounded",
  default: undefined,
});

export function formatToday(date = new Date()) {
  const label = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}
