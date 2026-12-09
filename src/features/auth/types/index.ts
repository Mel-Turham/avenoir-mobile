export type PasswordLevel = "weak" | "medium" | "strong";

export type PasswordStrength = {
  level: PasswordLevel;
  tip: string;
};
