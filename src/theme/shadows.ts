const light = {
  shell: "0 3px 14px rgba(0, 0, 0, 0.05)",
  card: "0 2px 5px rgba(0, 0, 0, 0.08), 0 8px 18px rgba(0, 0, 0, 0.04)",
  float:
    "0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 8px 24px -4px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)",
};

const dark: typeof light = {
  shell: "none",
  card: "inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 2px 6px rgba(0, 0, 0, 0.25)",
  float:
    "0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 12px 32px -4px rgba(0, 0, 0, 0.6), 0 2px 8px rgba(0, 0, 0, 0.4)",
};

export const shadowPalette = { light, dark } as const;

export type Shadows = typeof light;
