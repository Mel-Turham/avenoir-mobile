export type OnboardingFragment = "today" | "link" | "advance";

export type OnboardingSlide = {
  key: string;
  eyebrow: string;
  title: string;
  description: string;
  fragment: OnboardingFragment;
};
