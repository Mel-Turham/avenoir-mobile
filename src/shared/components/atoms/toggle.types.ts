export type ToggleProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  size?: "regular" | "small";
};

export const smallToggle = {
  transform: [{ scale: 0.78 }],
  marginVertical: -3.5,
  marginHorizontal: -5.5,
};
