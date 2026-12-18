import type { Colors, SystemColor } from "@/shared/theme";

export function withAlpha(hex: string, alpha: number) {
  const value = hex.replace("#", "");
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function mix(hex: string, base: string, amount: number) {
  const channels = (value: string) => {
    const clean = value.replace("#", "");
    return [0, 2, 4].map((start) =>
      Number.parseInt(clean.slice(start, start + 2), 16),
    );
  };
  const top = channels(hex);
  const bottom = channels(base);
  return `#${top
    .map((channel, index) =>
      Math.round(channel * amount + bottom[index] * (1 - amount))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export const groupedFill = {
  light: "rgba(118, 118, 128, 0.12)",
  dark: "rgba(255, 255, 255, 0.1)",
} as const;

export function systemTint(colors: Colors, color: SystemColor) {
  return color === "gray" ? colors.mutedForeground : colors.system[color];
}
