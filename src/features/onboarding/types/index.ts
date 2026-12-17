import type { SystemColor } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

export type OnboardingStepKey =
  | "intro"
  | "personal"
  | "team"
  | "connect"
  | "start";

export type SpaceKind = "personal" | "team";

export type OnboardingStep = {
  key: OnboardingStepKey;
  eyebrow?: string;
  space?: SpaceKind;
  title: string;
  titleMuted?: string;
  description: string;
  action: string;
};

export type UsageOption = {
  key: SpaceKind;
  title: string;
};

export type WallTile = {
  key: string;
  title: string;
  meta: string;
  icon: Glyph;
  color: "primary" | "green" | "orange" | "indigo" | "pink" | "teal";
};

export type Presence = "available" | "meeting" | "off";

export type TeamMember = {
  key: string;
  name: string;
  role: string;
  color: SystemColor;
  presence: Presence;
};
