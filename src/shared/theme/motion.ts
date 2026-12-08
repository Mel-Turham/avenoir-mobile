export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;

export const spring = {
  snappy: { duration: 300, dampingRatio: 1 },
  settle: { duration: 450, dampingRatio: 1 },
  gentle: { duration: 650, dampingRatio: 1 },
} as const;
