import type { Glyph } from "@/shared/types/glyph";

export type OnboardingStepKey = "intro" | "personal" | "team" | "goals";

export type OnboardingStep = {
  key: OnboardingStepKey;
  eyebrow?: string;
  title: string;
  titleMuted?: string;
  description: string;
  action: string;
};

export type OnboardingGoal = {
  key: string;
  label: string;
  icon: Glyph;
};

export type WallTile = {
  key: string;
  title: string;
  meta: string;
  icon: Glyph;
  color: "primary" | "green" | "orange" | "indigo" | "pink" | "teal";
};
