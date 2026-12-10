import { Platform } from "react-native";

export const controlHeight = Platform.select({
  android: { sm: 40, md: 40, lg: 56 },
  default: { sm: 34, md: 44, lg: 50 },
});

export const fabRadius = 16;

export const fieldRadius = 22;
