import type { PasswordLevel, PasswordStrength } from "../types";

export const passwordLevels: PasswordLevel[] = ["weak", "medium", "strong"];

const rules = [
  {
    test: (value: string) => value.length >= 8,
    tip: "Utilisez au moins 8 caractères.",
  },
  {
    test: (value: string) => /\p{Ll}/u.test(value) && /\p{Lu}/u.test(value),
    tip: "Mélangez majuscules et minuscules.",
  },
  { test: (value: string) => /\d/.test(value), tip: "Ajoutez un chiffre." },
  {
    test: (value: string) => /[^\p{L}\d\s]/u.test(value),
    tip: "Ajoutez un symbole.",
  },
];

export function getPasswordStrength(value: string): PasswordStrength {
  const missing = rules.filter((rule) => !rule.test(value));
  const level: PasswordLevel =
    missing.length === 0
      ? "strong"
      : missing.length === 1 && value.length >= 8
        ? "medium"
        : "weak";

  return { level, tip: missing[0]?.tip ?? "Mot de passe solide." };
}
